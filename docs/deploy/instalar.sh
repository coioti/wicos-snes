#!/usr/bin/env bash
set -euo pipefail
cd /www/wwwroot/wicos.online
test -f server.js && test -f views.js && test ! -L views.js || exit 1
original=7f720d0ca86ae3ff1896e14492d8bab612057c0f91e18a4fa9aada68a0c8da4d
novo=80060ad8a0f5d90d3652b37dc43adb469c7417d3f2b3399fc2af06d1e147d7bd
atual=$(sha256sum views.js | cut -d' ' -f1)
if [[ "$atual" == "$novo" ]]; then echo "Já instalado. Reinicie o projeto do site no aaPanel."; exit 0; fi
[[ "$atual" == "$original" ]] || { echo "views.js foi personalizado. Atualização interrompida antes de alterar arquivos."; exit 1; }
tmp=$(mktemp --suffix=.js .wicos-XXXXXXXX)
trap 'rm -f -- "$tmp"' EXIT
cat > "$tmp" <<'WICOS_VIEW_END'
import {gh} from './releases.js'
export const routes=['/','/download','/novidades','/suporte','/status','/apoiar','/imprensa','/comunidade']
const wallets=[['BTC','Bitcoin','bc1qppv36w0a5l4274dd4zaff755a3xcq56cgmlymr'],['ETH','Ethereum Mainnet','0x06902496101F65fCC72a47b06283aC50982909c0'],['SOL','Solana','3bumALBqHdNUP7maXSt6ErbhWZFErCoBSxjsn5HpfHLG'],['BNB','BNB Smart Chain (BEP-20)','0x06902496101F65fCC72a47b06283aC50982909c0']]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let stars, refreshAfter=0
function starCount(){
 if(Date.now()>=refreshAfter){
  refreshAfter=Date.now()+300000
  fetch('https://api.github.com/repos/coioti/wicos-snes',{signal:AbortSignal.timeout(5000)})
   .then(r=>r.ok?r.json():null).then(r=>{if(Number.isSafeInteger(r?.stargazers_count)&&r.stargazers_count>=0)stars=r.stargazers_count}).catch(()=>{})
 }
 return stars===undefined?'':' · '+stars
}
export function render(route,en,m,stale,rooms){
 const t=(a,b)=>en?b:a,base=en?'/en':'',url=r=>base+r,locale=t('pt-BR','en-US')
 const labels=t(['Início','Download','Novidades','Suporte','Status','Apoiar','Imprensa','Comunidade'],['Home','Download','Updates','Support','Status','Donate','Press','Community'])
 const s=m.stable,v=m.video, date=x=>new Date(x).toLocaleDateString(locale,{timeZone:'America/Sao_Paulo',month:'short',year:'numeric',day:'numeric'})
 const channel=r=>r.beta?'Beta':t('Estável','Stable')
 const nav=routes.slice(0,6).map((r,i)=>`<a href="${url(r)}" ${r===route?'aria-current="page"':''}>${i===5?'♡ ':''}${labels[i]}</a>`).join('')
 const brand=`<a class="brand" href="${url('/')}"><img src="/icon.png" width="46" height="46" alt="">WICOS<span>SNES</span></a>`
 const down='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>'
 const btn=r=>`<a class="btn" href="${r.exe||r.url}">${down}${r.exe?t('Baixar para Windows','Download for Windows'):t('Ver no GitHub','View on GitHub')}</a>`
 const size=r=>r.size?(r.size/1048576).toFixed(1)+' MiB':t('Instalador pendente','Installer pending')
 const notes=r=>{
 const parts=r.notes.split(/^#{1,4} +English.*$/mi)
 const str=(en&&parts[1]||parts[0]).replace(/^## Português.*$/mi,'').replace(/\*\*|`/g,'').replace(/^#+ /gm,'').trim()
 return '<div class="notes">'+esc(str||t('Consulte a publicação no GitHub.','See the release on GitHub.'))+'</div>'}
 const copy=value=>`<div class="copy"><code>${esc(value)}</code><button data-copy>${t('Copiar','Copy')}</button></div>`
 const hero=t('Seus clássicos de Super Nintendo no Windows. Organize sua coleção, salve a partida e jogue online com um amigo.','Your Super Nintendo classics on Windows. Organize your games, save your progress and play online with a friend.')
 const gallery=t(['Biblioteca','Coleção','Controles','Configurações'],['Library','Collection','Controls','Settings'])
 const videos=`<section id="trailer"><small>WICOS SNES &nbsp; / &nbsp; ${v.tag}</small><h2>${t('Trailer oficial','Official trailer')}</h2>
 <video controls playsinline preload="none" poster="${v.poster||'/icon.png'}" src="${v.mp4}">${['pt','en'].map(l=>v[l]?`<track kind="subtitles" srclang="${l}" src="${v[l]}" label="${l==='pt'?'Português':'English'}" ${l===t('pt','en')?'default':''}>`:'').join('')}</video>
 <a class="more" href="${v.mp4}" download>${t('Baixar trailer','Download trailer')} ↓</a></section>`
 const release=r=>`<article><small>${channel(r)} &nbsp; / &nbsp; ${date(r.date)}</small><h2>WICOS SNES ${r.v}</h2><p>Windows x64 · ${size(r)} · ${r.count} downloads</p>${btn(r)}
 <div class="links"><a href="${r.source}">${t('Código-fonte','Source code')} ZIP</a><a href="${r.url}">GitHub ↗︎</a>${r.sums?`<a href="${r.sums}">SHA256SUMS.txt</a>`:''}</div>
 ${r.hash?'<h3>SHA-256</h3>'+copy(r.hash):''}<details><summary>${t('Notas da versão','Release notes')}</summary>${notes(r)}</details></article>`
 const count=m.history.reduce((n,r)=>n+r.count,0)
 const head=(a,b)=>`<small>WICOS SNES &nbsp; / &nbsp; ${labels[routes.indexOf(route)]}</small><h1>${t(a,b)}</h1>`
 const stat=`<span data-health>${rooms.ok?t('Online','Online'):t('Verificando','Checking')}</span>`
 const star=`<a class="btn ghost" href="${gh}">★ ${t('Dê uma estrela no GitHub','Star on GitHub')}${starCount()}</a>`
 const communityLinks=`<div class="links"><a href="${url('/comunidade')}">${labels[7]} ↗</a><a href="${url('/imprensa')}">${labels[6]} ↗</a></div>`
 const kit=gh+'/releases/download/v0.4.9/WICOS-SNES-Kit-049.zip'
 const homepage=()=>`<section class="hero">
 <div><a class="badge" href="${url('/novidades')}">${s.tag} &nbsp; · &nbsp; ${channel(s)} &nbsp; ↗︎</a><h1>WICOS <em>SNES</em></h1><p>${hero}</p>
 <div class="actions">${btn(s)}<a href="#trailer" class="btn ghost">▷ &nbsp; Trailer</a></div>
 <div class="actions">${star}</div>${communityLinks}
 <p class="meta">Windows x64 &nbsp; · &nbsp; ${size(s)} &nbsp; · &nbsp; <a href="${url('/download')}">${t('Versões e SHA-256','Versions and SHA-256')}</a></p></div>
 <div class="gallery"><a href="/library.webp" id="zoom" target="_blank" rel="noopener"><img id="screen" src="/library.webp" alt="${gallery[0]}"></a>
 <div class="tabs">${['library','collection','controls','settings'].map((a,i)=>`<button data-shot="/${a}.webp" aria-pressed="${i===0}">${gallery[i]}</button>`).join('')}</div></div></section>
 <div class="strip"><a href="${url('/status')}"><small>Multiplayer</small><b>${stat}</b></a><a href="${url('/status')}"><small>${t('Salas públicas abertas','Open public rooms')}</small><b data-total>${rooms.total??'—'}</b></a><a href="${url('/download')}"><small>${t('Downloads do instalador','Installer downloads')}</small><b>${count.toLocaleString(locale)}</b></a><a href="${gh}"><small>${t('Código aberto','Open source')}</small><b>GitHub ↗︎</b></a></div>
 <section><small>${t('Dentro do emulador','Inside the emulator')}</small><h2>${t('Da biblioteca à partida','From library to game')}</h2><div class="grid three">
 ${[t(['Sua coleção','Importe uma pasta com ROMs ou ZIPs. O WICOS busca capas e informações dos jogos.'],['Your library','Import a folder of ROMs or ZIP files. WICOS looks up artwork and game details.']),t(['Jogue em dupla','Entre em uma sala pública ou crie uma sala privada com senha. Use F2 para conversar ou silenciar.'],['Play together','Join a public room or set a password for a private match. Press F2 to chat or mute.']),t(['Continue de onde parou','Salve com F5, carregue com F8 e rebobine com R. Configure dois controles para jogar no mesmo PC.'],['Pick up where you left off','Save with F5, load with F8 and rewind with R. Set up two controllers for local play.'])].map(([h,d],i)=>`<article><small>0${i+1} &nbsp; ╱╱</small><h3>${h}</h3><p>${d}</p></article>`).join('')}</div></section>
 ${videos}<section><small>${s.tag} · ${date(s.date)}</small><h2>${t('Novidades','What’s new')}</h2>${notes(s)}<a class="more" href="${url('/novidades')}">${t('Todas as versões','All releases')} →</a></section>`
 const pages={
 '/imprensa':()=>head('Sala de imprensa','Press room')+`
 <p>${t('O WICOS SNES é um emulador brasileiro de Super Nintendo para Windows x64. Willian Costa (Coioti) desenvolve o projeto com Electron e bsnes. A dupla pode jogar em um PC ou testar uma sala online.','WICOS SNES is a free, open-source SNES emulator for Windows x64 by Brazilian developer Willian Costa (Coioti). Built with Electron and bsnes, it supports couch play and experimental online rooms.')}</p>
 <div class="actions"><a class="btn" href="${kit}">${down}${t('Kit de imprensa','Press kit')} · ZIP</a><a class="btn ghost" href="${url('/')}#trailer">▷ Trailer</a></div>
 <section class="grid"><article><small>WICOS SNES · 0.4.9</small><h2>${t('Para criadores','For creators')}</h2><p>${t('10 artes, 5 vídeos verticais em português, banner, logotipo, capturas e textos em português e inglês.','10 graphics, 5 vertical videos in Portuguese, a banner, logo, screenshots and bilingual copy.')}</p><div class="links"><a href="${gh}/blob/main/docs/PRESS.md">${t('Release bilíngue','Bilingual press release')}</a><a href="${gh}/discussions">${t('Contato público','Public contact')}</a></div></article>
 <article><small>${t('Ficha técnica','Key facts')}</small><h2>${s.tag} · Windows x64</h2><p>${t('Gratuito e de código aberto. Modo online experimental. A versão 0.4.9 não é assinada.','Free and open source. Experimental online play. Version 0.4.9 is unsigned.')}</p><div class="links"><a href="${url('/download')}">Download</a><a href="${gh}/blob/main/LICENSE">GPL</a><a href="${gh}/blob/main/CODE_SIGNING.md">Code signing policy</a></div></article></section>`,
 '/comunidade':()=>head('Comunidade','Community')+`
 <p>${t('Qual recurso faria diferença na sua próxima partida? Procure uma ideia parecida, vote ou conte o que gostaria de fazer.','What would make your next session better? Search existing ideas, vote or suggest a feature.')}</p>
 <div class="actions"><a class="btn" href="${gh}/discussions/categories/ideas">${t('Ver e sugerir ideias','Browse and suggest ideas')}</a>${star}</div>
 <section class="grid"><article><h2>${t('Encontrou um erro?','Found a bug?')}</h2><p>${t('Informe a versão do Windows, a versão do WICOS e os passos para reproduzir o problema. Não inclua ROMs, senhas, convites ou IPs.','Include Windows and WICOS versions and steps to reproduce. Keep ROMs, passwords, invites and IP addresses private.')}</p><a class="more" href="${gh}/issues/new">${t('Relatar erro','Report a bug')} →</a></article>
 <article><h2>${t('Quero participar','Get involved')}</h2><p>${t('Teste os controles, melhore a tradução ou mostre uma partida em dupla.','Test controllers, improve translations or showcase a two-player session.')}</p><div class="links"><a href="${gh}/blob/main/CONTRIBUTING.md">${t('Como contribuir','Contributing')}</a><a href="${url('/imprensa')}">${labels[6]}</a></div></article></section>`,

 '/':homepage,
 '/download':()=>{let beta=m.history.find(r=>r.beta&&Date.parse(r.date)>Date.parse(s.date));return head('Baixe o emulador','Download the emulator')+`<p>${t('O instalador da 0.4.8 não tem assinatura digital. Confira o SHA-256 antes de executar e faça backup dos seus saves.','The 0.4.8 installer is unsigned. Verify the SHA-256 before running it and back up your saves.')}</p><div class="grid">${release(s)}${beta?release(beta):`<article><small>Beta</small><h2>${t('Sem nova Beta','No newer beta')}</h2><p>${t('Não há pré-lançamento mais recente que a versão estável.','No prerelease has been published since the stable release.')}</p><a class="more" href="${url('/novidades')}#beta">${t('Betas anteriores','Past betas')} →</a></article>`}</div>
 <section><h2>${t('Verifique o arquivo','Check the file')}</h2><p>${t('Abra o PowerShell na pasta do instalador. Compare o resultado inteiro com o SHA-256 acima ou com SHA256SUMS.txt. Se for diferente, não execute o arquivo.','Open PowerShell in the installer folder. Compare the full result with the SHA-256 above or SHA256SUMS.txt. If they differ, do not run it.')}</p>${s.exe?copy('Get-FileHash .\\'+s.name+' -Algorithm SHA256'):''}</section>`},
 '/novidades':()=>head('Histórico de versões','Release history')+[false,true].map(beta=>`<section id="${beta?'beta':'stable'}"><h2>${channel({beta})}</h2>${m.history.filter(r=>r.beta===beta).map((r,i)=>`<details ${!beta&&!i?'open':''}><summary>${r.tag} &nbsp; · &nbsp; ${date(r.date)} &nbsp; · &nbsp; ${r.count} downloads</summary>${notes(r)}<div class="links"><a href="${r.url}">GitHub ↗︎</a><a href="${r.source}">ZIP</a>${r.exe?`<a href="${r.exe}">Windows · ${size(r)}</a>`:''}</div></details>`).join('')||'—'}</section>`).join(''),
 '/status':()=>head('Status dos serviços','Service status')+`<div class="grid"><article><small>salas.wicos.online</small><h2>${stat}</h2><p>${t('Salas públicas aguardando jogadores','Public rooms waiting for players')} · <b data-total>${rooms.total??'—'}</b></p><p>${t('Última consulta','Last check')} <time data-check>—</time></p></article><article><small>GitHub Releases</small><h2 data-git>${stale?'Cache':'OK'}</h2><p>${t('Última sincronização','Last sync')} <time data-sync>${date(m.time)}</time></p><p>${count} ${t('downloads de instaladores em','installer downloads across')} ${m.history.length} ${t('versões','releases')}</p></article></div><p>${t('O site consulta o servidor a cada 30 segundos. Um traço indica que a lista não pôde ser confirmada. Salas privadas e partidas em andamento não entram no total.','The server is checked every 30 seconds. A dash means the list could not be confirmed. Private rooms and ongoing matches are excluded.')}</p>`,
 '/apoiar':()=>head('Apoie o projeto','Support the project')+`<p>${t('O emulador é gratuito. Se quiser contribuir, escolha a moeda e confira a rede e o endereço antes de enviar. As transferências são irreversíveis.','The emulator is free. To contribute, choose a coin and verify the network and address before sending. Transfers are irreversible.')}</p><div class="grid">${wallets.map(([coin,net,address])=>`<article><small>${coin}</small><h3>${net}</h3><img src="/${coin}.png" width="185" height="185" alt="QR ${coin}">${copy(address)}</article>`).join('')}</div>`,
 '/suporte':()=>head('Central de ajuda','Help center')+[
 ['Como começo a jogar?','How do I get started?','Instale o aplicativo, clique em Adicionar ROM ou Adicionar pasta e selecione um jogo da sua coleção. Clique em Jogar. ROMs não estão incluídas.','Install the app, choose Adicionar ROM or Adicionar pasta and select a game from your collection. Click Jogar. No ROMs are included.'],
 ['Como jogo online?','How do I play online?','Atualize os dois PCs. Em Jogar online, escolha Salas públicas → Entrar e aguarde o anfitrião. Para uma sala privada, compartilhe o código e a senha separadamente. Uma conexão direta pode revelar seu IP ao outro jogador.','Update both PCs. Select Jogar online → Salas públicas → Entrar and wait for host approval. Share a private room’s code and password separately. Direct connections may reveal your IP to the other player.'],
 ['Como atualizo o WICOS?','How do I update?','Em Configurações → Verificar atualizações, escolha Estável ou Beta. Leia as novidades e confirme a instalação. Antes, copie %APPDATA%\\WICOS SNES para uma pasta segura.','Open Configurações → Verificar atualizações and select Estável or Beta. Review the changes and confirm installation. Back up %APPDATA%\\WICOS SNES first.'],
 ['O Windows exibiu um aviso. E agora?','What if Windows shows a warning?','Confira a origem e o SHA-256 na página de download. A versão 0.4.8 não é assinada. Se tiver dúvidas, não execute o instalador.','Check the source and SHA-256 on the download page. Version 0.4.8 is unsigned. If unsure, do not run the installer.']
 ].map(([a,b,c,d])=>`<details><summary>${t(a,b)}</summary><p>${t(c,d)}</p></details>`).join('')+`<div class="links"><a href="${gh}/issues/new">${t('Relatar problema','Report an issue')} ↗︎</a><a href="${url('/status')}">Status ↗︎</a><a href="${gh}/releases/tag/v0.4.7">${t('Servidor de salas e guia','Room server and guide')} ↗︎</a></div>`}
 const title=route==='/'?t('WICOS SNES — Emulador de Super Nintendo para Windows','WICOS SNES — Super Nintendo emulator for Windows'):labels[routes.indexOf(route)]+' · WICOS SNES'
 return `<!doctype html><html lang="${t('pt-BR','en')}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${labels[routes.indexOf(route)]} · ${hero}"><link rel="canonical" href="https://wicos.online${url(route)}"><link rel="alternate" hreflang="pt-BR" href="https://wicos.online${route}"><link rel="alternate" hreflang="en" href="https://wicos.online/en${route}"><meta property="og:title" content="${title}"><meta property="og:image" content="https://wicos.online/library.webp"><link rel="icon" href="/icon.png"><link rel="stylesheet" href="/style.css"><script defer src="/app.js"></script><meta property="og:title" content="${title}"><meta property="og:description" content="${hero}"><meta property="og:image" content="https://wicos.online/library.webp"></head>
 <body><header><div>${brand}<nav id="nav">${nav}</nav><a class="lang" hreflang="${t('en','pt-BR')}" href="${en?'':'/en'}${route}">${t('EN','PT')}</a><button id="menu" aria-expanded="false" aria-controls="nav" aria-label="Menu">☰</button></div></header>
 <main>${stale?`<p class="warning">${t('Última cópia disponível','Last available snapshot')} · ${date(m.time)} · <a href="${gh}/releases">GitHub ↗︎</a></p>`:''}${pages[route]()}</main>
 <footer>${brand}${communityLinks}<p>${t('Projeto independente, sem vínculo com a Nintendo. Não inclui jogos.','Independent project, unaffiliated with Nintendo. No games included.')}</p><div class="links"><a href="${gh}">GitHub</a><a href="${gh}/blob/main/PRIVACY.md">${t('Privacidade','Privacy')}</a><a href="${url('/apoiar')}">♡ ${labels[5]}</a></div></footer></body></html>`
}
WICOS_VIEW_END
echo "$novo  $tmp" | sha256sum -c -
nodebin=/www/server/nodejs/v25.9.0/bin/node
if [[ ! -x "$nodebin" ]]; then nodebin=$(command -v node); fi
"$nodebin" --check "$tmp"
backup=$(mktemp -d /root/wicos-pre-kit-XXXXXXXX)
cp -p views.js "$backup/views.js"
chown --reference=views.js "$tmp"
chmod --reference=views.js "$tmp"
mv -f -- "$tmp" views.js
echo "Backup em $backup/views.js"
echo "Reinicie somente o projeto Node do site na porta 32145 no aaPanel."
