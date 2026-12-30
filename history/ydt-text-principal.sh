#!/usr/bin/env bash
# YDT American History - texts from the teacher page to the principal's phone.
# For the Debian 12/13 server already set up with ydt-selfhost.
#
#   sudo bash ydt-text-principal.sh install   set it up (asks for the Textbelt key)
#   sudo bash ydt-text-principal.sh status    check it
#   sudo bash ydt-text-principal.sh remove    undo it
#
# What it does:
#  - Installs one small service, ydt-text. Every 3 seconds it looks in the local
#    database for a text the teacher wrote and sends it through textbelt.com.
#  - Keeps the Textbelt key in /etc/ydt-selfhost/textbelt.key, readable by root only.
# What it does not do:
#  - No open ports and nothing public. It only makes outgoing HTTPS calls to textbelt.com.
#  - No internet for the laptops, and no change to nginx, ydt-api or the daily update.
#  - The daily update can't change the service. Run install again to update it.
# The principal types his own number on the teacher page. It is not in this file.
set -euo pipefail

DB=ydt
KEYFILE=/etc/ydt-selfhost/textbelt.key
PROG=/usr/local/lib/ydt-text/sender.py
UNIT=/etc/systemd/system/ydt-text.service

say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }
sql() { runuser -u postgres -- psql -XqAt -v ON_ERROR_STOP=1 -d "$DB" -c "$1"; }

write_prog() {
  install -d -m 755 "$(dirname "$PROG")"
  cat >"$PROG" <<'PY'
import json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request

API = os.environ.get("YDT_TEXT_API", "https://textbelt.com")
DB = os.environ.get("YDT_TEXT_DB", "ydt")
KEY = open(os.path.join(os.environ["CREDENTIALS_DIRECTORY"], "key")).read().strip()


def sql(query, **values):
    """Run one query. Values go in as psql variables, so quotes in a text are safe."""
    cmd = ["psql", "-XqAt", "-v", "ON_ERROR_STOP=1", "-d", DB]
    for k, v in values.items():
        cmd += ["-v", f"{k}={'' if v is None else v}"]
    r = subprocess.run(cmd, input=query, capture_output=True, encoding="utf-8", timeout=20,
                       env={**os.environ, "PGCLIENTENCODING": "UTF8"})
    if r.returncode:
        raise RuntimeError(r.stderr.strip()[:200])
    return r.stdout.strip()


def call(path, form=None):
    data = urllib.parse.urlencode(form).encode() if form else None
    req = urllib.request.Request(API + path, data=data, headers={"User-Agent": "ydt-text/1"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        # an error page still counts as an answer: the text was refused
        try:
            return json.load(e)
        except ValueError:
            return {"success": False, "error": f"The texting company answered with error {e.code}."}


def done(tid, status, info=None, ref=None):
    sql("select public._hist_text_done(:'id'::bigint, :'st', nullif(:'info',''), nullif(:'ref',''))",
        id=tid, st=status, info=info, ref=ref)


def main():
    left, problem, last_check = None, None, 0.0
    while True:
        try:
            job = json.loads(sql("select public._hist_text_next(nullif(:'l','')::int, nullif(:'p',''))", l=left, p=problem))
        except Exception as e:
            print("database:", e, file=sys.stderr, flush=True)
            time.sleep(15)
            continue
        t = job.get("send")
        try:
            if t:
                try:
                    r = call("/text", {"phone": t["to"], "message": t["body"], "key": KEY, "sender": "YDT"})
                except Exception as e:
                    # no answer: it may or may not have gone out, so it is never sent a second time
                    print("send:", type(e).__name__, file=sys.stderr, flush=True)
                    problem = "The server could not reach the texting company."
                    done(t["id"], "failed", "No answer from the texting company. It may not have gone out.")
                else:
                    if isinstance(r.get("quotaRemaining"), int):
                        left = r["quotaRemaining"]
                    if r.get("success"):
                        problem = None
                        done(t["id"], "sent", ref=str(r["textId"]) if r.get("textId") else None)
                    else:
                        problem = str(r.get("error") or "The texting company refused the text.")[:160]
                        done(t["id"], "failed", problem)
            if job.get("check") and time.time() - last_check > 15:
                last_check = time.time()
                for c in job["check"]:
                    try:
                        st = call("/status/" + urllib.parse.quote(c["ref"], safe="")).get("status")
                    except Exception:
                        continue
                    if st == "DELIVERED":
                        done(c["id"], "delivered")
                    elif st == "FAILED":
                        done(c["id"], "failed", "The phone company did not deliver it.")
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
Description=YDT American History - texts to the principal
After=postgresql.service network-online.target
Wants=network-online.target

[Service]
User=postgres
LoadCredential=key:$KEYFILE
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
  [[ $(sql "select to_regprocedure('public._hist_text_next(int,text)') is not null") == t ]] \
    || die "The program on this server is too old. Run: sudo ydt-selfhost update   then run this again."

  local key r
  if [[ -s $KEYFILE ]]; then read -rsp "Textbelt key (press Enter to keep the saved one): " key; else read -rsp "Textbelt key: " key; fi
  echo
  key=$(tr -d '[:space:]' <<<"$key")
  [[ -n $key || -s $KEYFILE ]] || die "No key was typed."
  [[ -n $key ]] || key=$(<"$KEYFILE")

  say "Checking the key with textbelt.com (no text is sent)"
  # the key goes in as an environment variable, so it never shows in the process list
  r=$(YK="$key" python3 -I - <<'PY'
import json, os, urllib.error, urllib.parse, urllib.request
d = urllib.parse.urlencode({"phone": "5555555555", "message": "test", "key": os.environ["YK"] + "_test"}).encode()
try:
    q = urllib.request.Request("https://textbelt.com/text", data=d, headers={"User-Agent": "ydt-text/1"})
    a = json.load(urllib.request.urlopen(q, timeout=20))
    print("ok" if a.get("success") else "refused: " + str(a.get("error")))
except urllib.error.HTTPError as e:
    print("refused: error", e.code)
except Exception as e:
    print("no connection:", type(e).__name__)
PY
)
  case "$r" in
    ok) echo "The key works." ;;
    "no connection"*) die "This server can't reach https://textbelt.com ($r). Allow this server (not the laptops) to reach it, then run this again." ;;
    *) die "Textbelt didn't accept the key ($r)." ;;
  esac

  say "Installing"
  install -d -m 755 "$(dirname "$KEYFILE")"
  (umask 077; printf '%s\n' "$key" >"$KEYFILE"); chmod 600 "$KEYFILE"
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
  echo "Working. The principal can now type his number on the teacher page, under"
  echo "\"Texts to your phone\", and press \"Send me a test text\"."
}

do_remove() {
  say "Removing"
  systemctl disable --now ydt-text 2>/dev/null || true
  rm -f "$UNIT" "$PROG" "$KEYFILE"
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
