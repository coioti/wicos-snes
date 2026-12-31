# Python 3 + msgpack. Execute com o RDB do Libretro e a árvore do repositório de capas.
import msgpack, json, sys, gzip
r=msgpack.Unpacker(raw=False)
r.feed(open(sys.argv[1],'rb').read()[16:])
rows=[]
for g in r:
 if not g or not g.get('sha1') or not g.get('name'):continue
 rows.append([g['sha1'].hex(),g['name'],g.get('releaseyear'),g.get('genre'),g.get('region'),g.get('developer'),g.get('publisher'),g.get('users')])
covers=[e['path'][14:-4] for e in json.load(open(sys.argv[2]))['tree'] if e['path'].startswith('Named_Boxarts/') and e['path'].endswith('.png')]
assert 'Super Mario World (USA)' in covers
print(len(rows),len(covers))
with gzip.open('catalog.json.gz','wt',encoding='utf8') as f:json.dump([rows,covers],f,ensure_ascii=False,separators=(',',':'))
tree=json.load(open(sys.argv[2]))['tree']
items=[[e['path'][len(folder)+1:-4] for e in tree if e['path'].startswith(folder+'/') and e['path'].endswith('.png')] for folder in ('Named_Snaps','Named_Titles')]
with gzip.open('scenes.json.gz','wt',encoding='utf8') as f:json.dump(items,f,ensure_ascii=False,separators=(',',':'))
