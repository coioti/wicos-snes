// Six digits identify a temporary room. Only the host can authorize sharing.
let room = null;
const serverUrl = () => db.roomsURL || "";
function stopRoom() {
  const r=room;
  room=null;
  if (!r) return;
  clearTimeout(r.timer);
  clearTimeout(r.deadline);
  if (r.key) api.signal(r.url,{action:"close",code:r.code,key:r.key}).catch(()=>{});
}
modal.addEventListener("close",()=>{ if (!modal.open) stopRoom(); });
function roomSettings(back) {
  panel("Servidor de salas");
  node("p","Informe o mesmo endereço HTTPS nos dois PCs. Use apenas um servidor de confiança. Ele recebe seu IP e os dados temporários de conexão.",content);
  const url=node("input","",content,"server-url");
  url.placeholder="https://salas.exemplo.com";
  url.value=serverUrl();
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
      db.roomsURL=value;
      persist();
      back();
    } catch { if (url.isConnected) msg("Não foi possível testar o servidor."); }
    finally {saveButton.disabled=false;}
  });
  saveButton.className="room-primary";
  action("← Voltar",back);
  url.focus();
}
function network() {
  if (channel?.readyState==="open") {
    panel("Dupla conectada");
    action("Encerrar sessão",()=>{disconnect();modal.close()});
    return;
  }
  disconnect();
  panel("Jogar online");
  const current=game;
  const config=()=>roomSettings(network);
  const box=node("div","",content,"room-options");
  node("strong","JOGADOR 1  ·  ANFITRIÃO",box);
  const games=db.games.filter(g=>!g.hidden).sort((a,b)=>titleOf(a).localeCompare(titleOf(b)));
  let list;
  if (!current && games.length) {
    list=node("select","",box);
    list.setAttribute("aria-label","Jogo da sala");
    for (const g of games) node("option",titleOf(g),list);
  } else node("p",current?titleOf(current):"Importe um jogo para hospedar. Você pode entrar sem ROM.",box);
  const create=action("Criar sala",()=>{
    if (!serverUrl()) return config();
    if (!current) {
      start(games[list.selectedIndex]);
      if (!game) return;
    }
    openRoom(true);
  },box);
  create.className="room-primary";
  create.disabled=!current&&!games.length;
  if (!current) {
    node("strong","JOGADOR 2  ·  CONVIDADO",box);
    const code=node("input","",box,"room-number");
    code.inputMode="numeric"; code.placeholder="Código de 6 dígitos";
    code.setAttribute("aria-label",code.placeholder);
    code.oninput=()=>{code.value=code.value.replace(/\s/g,"");};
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
function openRoom(host, code) {
  panel(host?"Sua sala":"Entrar em uma sala");
  const r=room={url:serverUrl(),code};
  const live=()=>room===r && modal.open;
  const state=node("p",host?"Criando sala…":"Buscando sala…",content);
  state.setAttribute("role","status");
  const area=node("div","",content,"room-info");
  const cancel=action("Cancelar",()=>{disconnect();network();});
  function fail(message) {
    if (!live()) return;
    disconnect();
    state.textContent=message;
    area.replaceChildren();
    cancel.textContent="Voltar";
  }
  const errors={404:"Sala inexistente, encerrada ou expirada. Peça um código novo.",409:"Sala ocupada. Peça ao anfitrião para criar outra.",403:"Sessão indisponível. Crie uma nova sala.",429:"Muitas tentativas. Aguarde um minuto."};
  async function request(action,sdp) {
    const {status,result}=await api.signal(r.url,{action,code:r.code,key:r.key,sdp});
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
      if (!/^\d{4}$/.test(result.check)) throw Error();
      state.textContent="Pedido de entrada. Confira se o jogador 2 vê a mesma identificação antes de aceitar.";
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
    const result=await request(host?"create":"join");
    if (!/^\d{6}$/.test(result.code)||!/^[0-9a-f]{64}$/.test(result.key)) throw Error();
    r.code=result.code; r.key=result.key;
    if (!live()) {await request("close");return;}
    if (host) {
      state.textContent="Envie os seis dígitos ao jogador 2. A sala expira em cinco minutos.";
      const digits=node("div",r.code,area,"room-digits");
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
