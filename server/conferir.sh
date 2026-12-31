#!/usr/bin/env bash
set -eu
base=${1:-http://127.0.0.1:32144}
base=${base%/}
python3 - "$base" <<'PY'
import sys,urllib.request,json
base=sys.argv[1]
if not (base.startswith('https://') or base=='http://127.0.0.1:32144'):sys.exit("Use https:// no domínio público")
def send(data=None):
 req=urllib.request.Request(base+'/v1/rooms',json.dumps(data).encode(),{'Content-Type':'application/json'}) if data else base+'/health'
 with urllib.request.urlopen(req,timeout=10) as r:return json.load(r)
assert send()==dict(ok=True,service='wicos-salas',protocol=1)
host=send(dict(action='create'))
try:
 guest=send(dict(action='join',code=host['code']))
 assert send(dict(action='poll',**host))['check']==guest['check']
finally:send(dict(action='close',**host))
print('OK • servidor, criação, entrada e encerramento de sala')
PY
