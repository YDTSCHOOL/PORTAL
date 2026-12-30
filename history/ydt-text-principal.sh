#!/usr/bin/env bash
# YDT American History - messages from the teacher page to the principal's phone.
# For the Debian 12/13 server already set up with ydt-selfhost.
#
#   sudo bash ydt-text-principal.sh install   set it up
#   sudo bash ydt-text-principal.sh status    check it
#   sudo bash ydt-text-principal.sh remove    undo it
#
# What it does:
#  - Installs one small service, ydt-text. Every 3 seconds it looks in the local
#    database for a message the teacher wrote and sends it through ntfy.sh, a free
#    service. It pops up in the ntfy app on the principal's phone.
# What it does not do:
#  - No open ports and nothing public. It only makes outgoing HTTPS calls to ntfy.sh.
#  - No internet for the laptops, and no change to nginx, ydt-api or the daily update.
#  - The daily update can't change the service. Run install again to update it.
# The principal's private code is made on the teacher page. It is not in this file.
set -euo pipefail

DB=ydt
PROG=/usr/local/lib/ydt-text/sender.py
UNIT=/etc/systemd/system/ydt-text.service

say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }
sql() { runuser -u postgres -- psql -XqAt -v ON_ERROR_STOP=1 -d "$DB" -c "$1"; }

write_prog() {
  install -d -m 755 "$(dirname "$PROG")"
  cat >"$PROG" <<'PY'
import json, os, subprocess, sys, time, urllib.error, urllib.request

API = os.environ.get("YDT_TEXT_API", "https://ntfy.sh")
DB = os.environ.get("YDT_TEXT_DB", "ydt")


def sql(query, **values):
    """Run one query. Values go in as psql variables, so quotes in them are safe."""
    cmd = ["psql", "-XqAt", "-v", "ON_ERROR_STOP=1", "-d", DB]
    for k, v in values.items():
        cmd += ["-v", f"{k}={'' if v is None else v}"]
    r = subprocess.run(cmd, input=query, capture_output=True, encoding="utf-8", timeout=20,
                       env={**os.environ, "PGCLIENTENCODING": "UTF8"})
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return r.stdout.strip()


def send(topic, body):
    """Returns None if ntfy took it, or the reason it was refused."""
    data = json.dumps({"topic": topic, "title": "American History", "message": body, "priority": 4}).encode()
    req = urllib.request.Request(API + "/", data=data, headers={"User-Agent": "ydt-text/2", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return None if json.load(r).get("id") else "The ntfy service gave an answer that made no sense."
    except urllib.error.HTTPError as e:
        return "Too many messages today for the free service." if e.code == 429 else f"The ntfy service refused it (error {e.code})."


def done(tid, status, info=None):
    sql("select public._hist_text_done(:'id'::bigint, :'st', nullif(:'info',''), null)", id=tid, st=status, info=info)


def main():
    problem = None
    while True:
        try:
            t = json.loads(sql("select public._hist_text_next(null, nullif(:'p',''))", p=problem)).get("send")
        except Exception as e:
            print("database:", e, file=sys.stderr, flush=True)
            time.sleep(15)
            continue
        try:
            if t:
                try:
                    problem = send(t["to"], t["body"])
                except Exception as e:
                    # no answer: it may or may not have gone out, so it is never sent a second time
                    print("send:", type(e).__name__, file=sys.stderr, flush=True)
                    problem = "The server could not reach ntfy.sh."
                    done(t["id"], "failed", "No answer from the ntfy service. It may not have gone out.")
                else:
                    done(t["id"], "failed" if problem else "sent", problem)
        except Exception as e:
            print("sender:", type(e).__name__, str(e)[:200], file=sys.stderr, flush=True)
        time.sleep(3)


main()
PY
  chmod 644 "$PROG"
}

write_unit() {
  cat >"$UNIT" <<EOF
[Unit]
Description=YDT American History - messages to the principal
After=postgresql.service network-online.target
Wants=network-online.target

[Service]
User=postgres
ExecStart=/usr/bin/python3 -I $PROG
Restart=always
RestartSec=10
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes

[Install]
WantedBy=multi-user.target
EOF
}

do_install() {
  . /etc/os-release
  [[ ${ID:-} == debian ]] || die "This script is for Debian."
  command -v python3 >/dev/null || die "python3 is missing."
  [[ $(sql "select coalesce((select prosrc like '%topic%' from pg_proc where oid = to_regprocedure('public._hist_text_next(int,text)')), false)") == t ]] \
    || die "The program on this server is too old. Run: sudo ydt-selfhost update   then run this again."

  say "Checking that this server can reach ntfy.sh (nothing is sent)"
  python3 -I - <<'PY' || die "This server can't reach https://ntfy.sh. Allow this server (not the laptops) to reach it, then run this again."
import json, sys, urllib.request
try:
    q = urllib.request.Request("https://ntfy.sh/v1/health", headers={"User-Agent": "ydt-text/2"})
    ok = json.load(urllib.request.urlopen(q, timeout=20)).get("healthy")
except Exception as e:
    ok = False
    print("  ", type(e).__name__, str(e)[:150])
sys.exit(0 if ok else 1)
PY
  echo "Yes."

  say "Installing"
  write_prog
  write_unit
  systemctl daemon-reload
  systemctl enable ydt-text
  systemctl restart ydt-text
  sleep 6
  do_status
}

do_status() {
  say "Status"
  systemctl is-active --quiet ydt-text || die "The service isn't running. See: journalctl -u ydt-text"
  [[ $(sql "select coalesce((select (val->>'at')::timestamptz > now() - interval '1 minute' from public.hist_settings where key='text_beat'), false)") == t ]] \
    || die "The service is running but hasn't checked in. See: journalctl -u ydt-text"
  echo "Working. The principal can now press Turn on, on the teacher page, under"
  echo "\"Messages on your phone\"."
}

do_remove() {
  say "Removing"
  systemctl disable --now ydt-text 2>/dev/null || true
  rm -f "$UNIT" "$PROG"
  rmdir "$(dirname "$PROG")" 2>/dev/null || true
  systemctl daemon-reload
  sql "delete from public.hist_settings where key = 'text_beat'"
  echo "Done. The teacher's text button is gone. The program works as before."
}

[[ $EUID -eq 0 ]] || die "Run with sudo."
case "${1:-}" in
  install) do_install ;;
  status)  do_status ;;
  remove)  do_remove ;;
  *) echo "Usage: sudo bash $0 install | status | remove"; exit 1 ;;
esac
