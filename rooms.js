// Six digits identify a temporary room. Only the host can authorize sharing.
let room = null;
const officialRooms=RoomOrigin.official;
let sessionServer=RoomOrigin.preferred(db.roomsURL);
const serverUrl=()=>sessionServer;
let savedInvite="";
api.onInvite?.(code=>{
  if(!/^[1-9][0-9]{5}$/.test(code))return;
  savedInvite=code;
  if(!guest&&!game&&!peer&&!room&&!modal.open)network();
  else if(document.querySelector(".room-number") && modal.open){
    document.querySelector(".room-number").value=code;savedInvite="";
    msg("Convite recebido. Confira e clique em Entrar em uma sala.");
  }else msg("Convite recebido. Abra Jogar online na biblioteca.");
});
function healthBadge(){
  const tag=node("div","Verificando servidor…",content,"roomHealth");
  tag.setAttribute("role","status");
  async function check(){
    if(!tag.isConnected||!modal.open)return;
    let ok=false;
    try{ok=(await api.signal(serverUrl(),{action:"health"})).status===200;}catch{}
    if(!tag.isConnected||!modal.open)return;
    tag.dataset.ok=String(ok);
    tag.textContent=(ok?"●  Online":"●  Offline")+"   ·   "+serverUrl().replace("https://","");
    setTimeout(check,30000);
  }
  check();
}
function stopRoom() {
  const r=room;
  room=null;
  if (!r) return;
  clearTimeout(r.timer);
  clearTimeout(r.deadline);
  if (r.key) api.signal(r.url,{action:"close",code:r.code,key:r.key}).catch(()=>{});
}
modal.addEventListener("close",()=>{ if (!modal.open && room) { if(guest)exit();else disconnect(); } });
function roomSettings(back) {
  panel("Servidor de salas");
  node("p","Informe o mesmo endereço HTTPS nos dois PCs. Use apenas um servidor de confiança. Ele recebe seu IP e os dados temporários de conexão.",content);
  const url=node("input","",content,"server-url");
  url.placeholder=officialRooms;
  url.value=RoomOrigin.preferred(db.roomsURL);
  url.setAttribute("aria-label","Endereço do servidor");
  const saveButton=action("Testar e salvar",async()=>{
    const value=url.value.trim().replace(/\/$/,"");
    if (!/^(https:\/\/[^/?#@\s]+|http:\/\/127\.0\.0\.1:\d+)$/.test(value))
      return msg("Use apenas https:// e o domínio, sem caminho ou /health.");
    saveButton.disabled=true;
    msg("Consultando o servidor…");
    try {
      const response=await api.signal(value,{action:"health"});
      if (!url.isConnected) return;
      if (response.status!==200) return msg("Servidor indisponível. Confira domínio, certificado e /health.");
      const target=RoomOrigin.preferred(value);
      if(target===officialRooms && await RoomOrigin.resolve(target,false,api.signal)!==officialRooms)
        return msg("O novo servidor ainda não está disponível. Volte para Jogar online para usar a transição automática.");
      if(!url.isConnected||!modal.open)return;
      sessionServer=db.roomsURL=target;
      if(target===officialRooms)db.roomsMigrated=true;
      persist();
      back();
    } catch { if (url.isConnected) msg("Não foi possível testar o servidor."); }
    finally {saveButton.disabled=false;}
  });
  saveButton.className="room-primary";
  action("Usar servidor oficial",()=>{url.value=officialRooms;saveButton.click();});
  action("← Voltar",back);
  url.focus();
}
async function network() {
  if (channel?.readyState==="open") {
    chatPanel();
    return;
  }
  disconnect();
  panel("Jogar online");
  const checking=node("div","Conferindo servidor de salas…",content,"roomHealth");
  const selected=await RoomOrigin.resolve(db.roomsURL,db.roomsMigrated,api.signal);
  if(!checking.isConnected||!modal.open)return;
  checking.remove();
  sessionServer=selected;
  if(selected===officialRooms&&!db.roomsMigrated){
    db.roomsMigrated=true;
    db.roomsURL=officialRooms;
    persist();
  }
  healthBadge();
  if(selected===RoomOrigin.previous)node("small","Servidor anterior em uso durante a migração. O novo endereço será testado ao reabrir Jogar online.",content,"hint");
  const current=game;
  const config=()=>roomSettings(network);
  if(!current)action("Salas públicas",publicRooms).className="browseRooms";
  const box=node("div","",content,"room-options");
  node("strong","JOGADOR 1  ·  ANFITRIÃO",box);
  const games=db.games.filter(g=>!g.hidden).sort((a,b)=>titleOf(a).localeCompare(titleOf(b)));
  let list;
  if (!current && games.length) {
    list=node("select","",box);
    list.setAttribute("aria-label","Jogo da sala");
    for (const g of games) node("option",titleOf(g),list);
  } else node("p",current?titleOf(current):"Importe um jogo para hospedar. Você pode entrar sem ROM.",box);
  const options=roomModes(box,()=>{
    const selectedGame=current||games[list?.selectedIndex];
    const title=selectedGame?titleOf(selectedGame):"";
    return String(title||"").split(/[\\/]/).pop().trim().slice(0,72)||"Jogo de SNES";
  });
  const create=action("Criar sala",()=>{
    const choice=options();
    if(!choice)return;
    if (!serverUrl()) return config();
    if (!current) {
      start(games[list.selectedIndex]);
      if (!game) return;
    }
    openRoom(true,undefined,null,choice);
  },box);
  create.className="room-primary";
  create.disabled=!current&&!games.length;
  if (!current) {
    node("strong","JOGADOR 2  ·  CONVIDADO",box);
    const code=node("input","",box,"room-number");
    code.inputMode="numeric"; code.placeholder="6 dígitos ou link da sala";
    code.maxLength=80;
    if(savedInvite){code.value=savedInvite;savedInvite="";}
    code.setAttribute("aria-label",code.placeholder);
    code.oninput=()=>{code.value=parseInvite(code.value)||code.value.replace(/\s/g,"");};
    const enter=action("Entrar em uma sala",()=>{
      if (!serverUrl()) return config();
      if (!/^\d{6}$/.test(code.value)) {code.focus();return msg("Digite os seis números da sala.");}
      openRoom(false,code.value);
    },box);
    code.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();enter.click();}};
  }
  action(serverUrl()?"Servidor · "+serverUrl():"Configurar servidor de salas",config);
  action("Usar convite manual",()=>manualNetwork(!!game));
  node("small","Troque o código em particular. A conexão WebRTC direta pode revelar seu IP ao outro jogador. O servidor de salas e o STUN do Google recebem dados de rede.",content);
}
function openRoom(host, code, retry=null, choice={}) {
  const initial=choice.action||(host?"create":"join");
  panel(host?"Sua sala":"Entrar em uma sala");
  const r=room={url:retry?.url||serverUrl(),code,key:retry?.key,retry};
  const live=()=>room===r && modal.open;
  const state=node("p",host?"Criando sala…":"Buscando sala…",content);
  state.setAttribute("role","status");
  const area=node("div","",content,"room-info");
  const cancel=action(leaveLabel(host),()=>{
    if(guest)exit();else disconnect();
    network();
  });
  cancel.className="duoLeave";
  function fail(message) {
    if (!live()) return;
    if(guest)exit();else disconnect();
    state.textContent=message;
    area.replaceChildren();
    cancel.textContent="Voltar";
  }
  const errors={404:"Sala inexistente, encerrada ou expirada. Peça um código novo.",409:"Sala ocupada. Peça ao anfitrião para criar outra.",403:"Sessão indisponível. Crie uma nova sala.",429:"Muitas tentativas. Aguarde um minuto."};
  async function request(action,sdp) {
    let reply;
    for(let attempt=0;attempt<5;attempt++){
      try {
        const payload=action===initial?{...choice}:{};
        delete choice.password;
        reply=await api.signal(r.url,{...payload,action,code:r.code,key:r.key,sdp});
      }
      catch {reply={status:0};}
      if(!retry || !live() || (reply.status && reply.status<500))break;
      await new Promise(done=>setTimeout(done,1500));
      if(!live())throw Error();
    }
    const {status,result}=reply;
    if(status===401&&["join","unlock"].includes(action)&&live()){
      stopRoom();unlockRoom(code,action==="unlock");throw new CodeError("Senha necessária.");
    }
    if(["publish","locked"].includes(action)&&[400,404].includes(status))throw new CodeError(oldLobby);
    if(status===429&&action==="unlock")throw new CodeError("Limite de tentativas. Peça uma nova sala.");
    if(status===503)throw new CodeError("Servidor ocupado. Tente novamente em instantes.");
    if (status!==200) throw new CodeError(errors[status]||"Servidor indisponível. Confira sua conexão e o endereço configurado.");
    return result;
  }
  const run=fn=>fn().catch(e=>fail(e instanceof CodeError?e.message:"Falha ao conectar. Tente criar uma nova sala."));
  const later=()=>{if(live())r.timer=setTimeout(()=>run(poll),1600);};
  function connecting() {
    if (!live()) return;
    state.textContent="Conectando os jogadores…";
    area.replaceChildren();
    clearTimeout(r.deadline);
    r.deadline=setTimeout(()=>fail("A conexão direta não foi estabelecida. Tente outra rede. O servidor de salas não retransmite o jogo."),35000);
  }
  async function negotiate(sdp) {
    if (!live()) return;
    cancel.textContent=leaveLabel(host);
    state.textContent="Preparando a conexão…";
    area.replaceChildren();
    const pc=peer=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});
    pc.onconnectionstatechange=()=>{
      if (peer!==pc || pc.connectionState!=="failed") return;
      if (live()) return fail("A rede bloqueou a conexão direta ou o outro jogador saiu.");
      if (guest) exit(); else disconnect();
      msg("Conexão encerrada.");
    };
    if (host) {
      for (const tr of [...canvas.captureStream(60).getVideoTracks(),...streamOut.stream.getAudioTracks()]) pc.addTrack(tr);
      wire(pc.createDataChannel("player2"),true);
    } else {
      const stream=new MediaStream();
      $("video").srcObject=stream;
      pc.ontrack=e=>stream.addTrack(e.track);
      pc.ondatachannel=e=>{if (peer===pc && e.channel.label==="player2") wire(e.channel,false);};
      await pc.setRemoteDescription({type:"offer",sdp});
    }
    const desc=await local(pc);
    if (!live()) return;
    await request(host?"offer":"answer",desc.sdp);
    if (!live()) return;
    if (!host) return connecting();
    state.textContent="Aguardando a conexão do jogador 2…";
    later();
  }
  async function poll() {
    if (!live()) return;
    const result=await request("poll");
    if (!live()) return;
    if (host && result.stage==="pending") {
      if(retry)return negotiate();
      if (!/^\d{4}$/.test(result.check)) throw Error();
      state.textContent=initial==="publish"?"Um jogador quer entrar. Aceite apenas se confiar nele. A partida transmite o jogo e pode revelar seu IP.":"Pedido de entrada. Confira se o jogador 2 vê a mesma identificação antes de aceitar.";
      area.replaceChildren();
      node("strong","Identificação · "+result.check,area);
      const accept=action("Aceitar jogador 2",()=>run(()=>negotiate()),area);
      accept.className="room-primary";
      cancel.textContent="Recusar e fechar sala";
      return;
    }
    if (!host && result.stage==="offered") return negotiate(result.sdp);
    if (host && result.stage==="answered") {
      await peer.setRemoteDescription({type:"answer",sdp:result.sdp});
      connecting();
      return;
    }
    later();
  }
  r.deadline=setTimeout(()=>fail("A sala expirou. Crie uma nova sala."),300000);
  run(async()=>{
    if(retry){
      clearTimeout(r.deadline);
      r.deadline=setTimeout(()=>fail("Reconexão expirada. Crie uma nova sala."),45000);
      state.textContent="Reconectando a dupla…";
      return poll();
    }
    const result=await request(initial);
    if (!/^\d{6}$/.test(result.code)||!/^[0-9a-f]{64}$/.test(result.key)) throw Error();
    r.code=result.code; r.key=result.key;
    if (!live()) {await request("close");return;}
    if (host) {
      state.textContent=initial==="publish"?"Sala pública na lista por até cinco minutos. Aguarde um pedido de entrada.":initial==="locked"?"Sala privada por cinco minutos. Envie o link e a senha separadamente.":"Envie o código ou link. A sala expira em cinco minutos.";
      const digits=node("div",r.code,area,"room-digits");
      const link="wicos-snes://sala/"+r.code;
      const share=action("Copiar link",async()=>{
        try{await navigator.clipboard.writeText(link);share.textContent="Link copiado ✓";}
        catch{const text=node("input","",area,"server-url");text.value=link;text.readOnly=true;text.select();}
      },area);
      share.className="room-primary";
      const copy=action("Copiar código",async()=>{
        try {await navigator.clipboard.writeText(r.code);copy.textContent="Código copiado ✓";}
        catch { window.getSelection().selectAllChildren(digits);msg("Pressione Ctrl+C para copiar.");}
      },area);
    } else {
      state.textContent="Aguardando o anfitrião aceitar. Confirme com ele a identificação abaixo. Não é preciso digitar outro código.";
      node("strong","Identificação · "+result.check,area);
    }
    later();
  });
}
