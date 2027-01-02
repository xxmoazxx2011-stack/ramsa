#!/bin/bash
# Puts the Telegram bot on an Ubuntu server, so it answers day and night. Run it once on the server:
#   curl -fsSL https://raw.githubusercontent.com/xxmoazxx2011-stack/ramsa/main/bot/server-setup.sh -o setup.sh && bash setup.sh
# Needs about 4 GB of memory and 3 GB of disk. Intel, AMD and Arm processors all work.
set -e
[ "$(id -u)" = 0 ] && SUDO= || SUDO=sudo
ME=$(id -un); HOME_DIR=$HOME/ramsa
$SUDO apt-get update -qq; $SUDO apt-get install -y -qq git curl ca-certificates
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then curl -fsSL https://deb.nodesource.com/setup_22.x | $SUDO bash -; $SUDO apt-get install -y -qq nodejs; fi
if [ -d "$HOME_DIR/.git" ]; then git -C "$HOME_DIR" pull -q; else git clone -q --depth 1 https://github.com/xxmoazxx2011-stack/ramsa "$HOME_DIR"; fi
cd "$HOME_DIR/bot"; npm install --no-fund --no-audit --omit=dev
if ! grep -q '^TELEGRAM=' .env 2>/dev/null; then
  # The token is typed on the server itself. It is not shown and not sent anywhere else.
  read -rsp "Paste the bot token and press Enter: " T </dev/tty; echo
  [[ $T =~ ^[0-9]{6,}:[A-Za-z0-9_-]{30,}$ ]] || { echo "That is not a bot token."; exit 1; }
  (umask 077; echo "TELEGRAM=$T" >> .env)
fi
$SUDO tee /etc/systemd/system/ramsa.service >/dev/null <<UNIT
[Unit]
Description=RAMSA Telegram bot
After=network-online.target
Wants=network-online.target
[Service]
User=$ME
WorkingDirectory=$HOME_DIR/bot
ExecStartPre=-/usr/bin/env node update.mjs
ExecStart=/usr/bin/env node telegram.mjs
Restart=always
RestartSec=10
NoNewPrivileges=true
PrivateTmp=true
[Install]
WantedBy=multi-user.target
UNIT
$SUDO systemctl daemon-reload; $SUDO systemctl enable --now ramsa
echo "Done. RAMSA now starts by itself. Close it on your laptop first: one bot can only run in one place."
echo "To watch it: journalctl -u ramsa -f"
