#!/usr/bin/env bash
# YDT American History - private remote access for the principal.
# For the Debian 12/13 server already set up with ydt-selfhost.
#
#   sudo bash ydt-remote-access.sh install   set it up (run once)
#   sudo bash ydt-remote-access.sh status    check it
#   sudo bash ydt-remote-access.sh remove    undo it
#
# What it does:
#  - Installs Tailscale from Tailscale's own apt repository.
#  - Joins this server to ONE Tailscale account (the principal's).
#  - Over Tailscale, only port 80 (the program) can be reached. SSH, the
#    database and everything else on this server are blocked on that link.
# What it does not do:
#  - No port forwarding and no public address.
#  - No access to the rest of the school network (no routes are advertised).
#  - No change to nginx, the program, its data, or how the laptops connect.
set -euo pipefail

NAME=ydt-history
RULES=/etc/ydt-remote.nft
UNIT=/etc/systemd/system/ydt-remote-firewall.service
MARK=/etc/ydt-remote.installed

say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOPPED: %s\n' "$*" >&2; exit 1; }

write_rules() {
  cat >"$RULES" <<'NFT'
table inet ydt_remote
delete table inet ydt_remote
table inet ydt_remote {
  chain input {
    type filter hook input priority -10; policy accept;
    iifname != "tailscale0" accept
    ct state established,related accept
    meta l4proto { icmp, ipv6-icmp } accept
    tcp dport 80 accept
    drop
  }
  chain forward {
    type filter hook forward priority -10; policy accept;
    iifname "tailscale0" drop
  }
}
NFT
}

write_unit() {
  cat >"$UNIT" <<UNITEOF
[Unit]
Description=YDT remote access - allow only the history program over Tailscale
Before=tailscaled.service
After=nftables.service

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/sbin/nft -f $RULES
ExecStop=/usr/sbin/nft delete table inet ydt_remote

[Install]
WantedBy=multi-user.target
RequiredBy=tailscaled.service
UNITEOF
}

do_install() {
  . /etc/os-release
  [[ ${ID:-} == debian ]] || die "This script is for Debian."
  case "${VERSION_CODENAME:-}" in bookworm|trixie) ;; *) die "Needs Debian 12 or 13." ;; esac
  if command -v tailscale >/dev/null && [[ ! -f $MARK ]]; then
    die "Tailscale is already on this server. Nothing was changed. Set this up by hand so the existing setup isn't affected."
  fi

  say "Installing packages"
  apt-get update -qq
  apt-get install -y -qq ca-certificates curl nftables
  curl -fsS -o /dev/null http://127.0.0.1/history/ \
    || die "The history program isn't answering on port 80 of this server. Is this the right server?"

  say "Blocking everything except the program on the Tailscale link"
  touch "$MARK"
  write_rules
  nft -c -f "$RULES"
  write_unit
  systemctl daemon-reload
  systemctl enable ydt-remote-firewall
  systemctl restart ydt-remote-firewall

  say "Installing Tailscale"
  local base="https://pkgs.tailscale.com/stable/debian/$VERSION_CODENAME"
  curl -fsSL "$base.noarmor.gpg" -o /usr/share/keyrings/tailscale-archive-keyring.gpg
  curl -fsSL "$base.tailscale-keyring.list" -o /etc/apt/sources.list.d/tailscale.list
  apt-get update -qq
  apt-get install -y -qq tailscale
  systemctl enable --now tailscaled

  say "Connecting"
  echo "A sign-in link will appear below. Send it to the principal to open and"
  echo "approve with HIS Tailscale account. This window waits until he does."
  tailscale up --hostname="$NAME" --accept-dns=false --accept-routes=false

  do_status
  echo
  echo "One more step, in the principal's account at login.tailscale.com:"
  echo "Machines > $NAME > ... > Disable key expiry. Otherwise it stops after a few months."
}

do_status() {
  say "Status"
  local ip
  ip=$(tailscale ip -4 2>/dev/null) || die "Not connected to Tailscale. Run install."
  nft list table inet ydt_remote >/dev/null 2>&1 || die "The port block is NOT on. Run install again."
  echo "Connected. Only port 80 is open on the Tailscale link."
  echo "Address for the principal:  http://$ip/history/"
  echo "Teacher/principal page:     http://$ip/history/teacher.html"
}

do_remove() {
  [[ -f $MARK ]] || die "This script didn't set anything up here."
  say "Removing"
  tailscale logout || true
  systemctl disable --now tailscaled || true
  apt-get purge -y -qq tailscale || true
  rm -f /etc/apt/sources.list.d/tailscale.list /usr/share/keyrings/tailscale-archive-keyring.gpg
  systemctl disable --now ydt-remote-firewall || true
  rm -f "$UNIT" "$RULES" "$MARK"
  systemctl daemon-reload
  echo "Done. The program still works inside the school as before."
}

[[ $EUID -eq 0 ]] || die "Run with sudo."
case "${1:-}" in
  install) do_install ;;
  status)  do_status ;;
  remove)  do_remove ;;
  *) echo "Usage: sudo bash $0 install | status | remove"; exit 1 ;;
esac
