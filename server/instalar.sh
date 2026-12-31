#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ $EUID != 0 ]]; then echo 'Execute com sudo bash instalar.sh'; exit 1; fi
nodebin=""
for candidate in "${1:-}" "$(command -v node || true)" /www/server/nodejs/*/bin/node; do
  [[ -n "$candidate" && -x "$candidate" ]] || continue
  candidate=$(readlink -f "$candidate")
  [[ "$candidate" =~ ^/(usr|opt|www/server/nodejs)/[a-zA-Z0-9/._-]+$ ]] || continue
  [[ "$(stat -c %u "$candidate")" = 0 ]] || continue
  if "$candidate" -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)'; then nodebin="$candidate"; break; fi
done
if [[ -z "$nodebin" ]]; then echo 'Instale Node.js 24 no aaPanel ou indique o caminho completo para um binário instalado por root.'; exit 1; fi
echo "Node escolhido: $nodebin"
dest=/opt/wicos-salas
unit=/etc/systemd/system/wicos-salas.service
if [[ -e "$unit" ]] && ! grep -q '^# WICOS-SALAS-UNIT$' "$unit"; then echo 'Já existe um serviço com esse nome. Confira antes de continuar.'; exit 1; fi
if [[ -e "$dest" && ! -e "$dest/.wicos" ]]; then echo "Pasta já ocupada: $dest"; exit 1; fi
if ! systemctl is-active --quiet wicos-salas; then
 "$nodebin" -e 'const s=require("net").createServer();s.on("error",()=>{console.error("Porta 32144 ocupada");process.exit(1)});s.listen(32144,"127.0.0.1",()=>s.close())'
fi
"$nodebin" --check server.js
install -d -m 755 "$dest"
touch "$dest/.wicos"
install -m 644 server.js package.json tests.js LICENSE "$dest/"
cat > "$unit" <<UNIT
# WICOS-SALAS-UNIT
[Unit]
Description=WICOS SNES - salas
After=network.target
[Service]
Type=simple
DynamicUser=yes
WorkingDirectory=/opt/wicos-salas
ExecStart=$nodebin /opt/wicos-salas/server.js
Environment=PORT=32144
Restart=on-failure
RestartSec=5
NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
MemoryMax=384M
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable wicos-salas
systemctl restart wicos-salas
for n in {1..10}; do
 if curl --max-time 2 -fsS http://127.0.0.1:32144/health | grep -q '"service":"wicos-salas"'; then
  echo 'WICOS Salas ativo. Configure o proxy HTTPS no aaPanel.'; exit 0
 fi
 sleep 1
done
journalctl -u wicos-salas -n 15 --no-pager
exit 1
