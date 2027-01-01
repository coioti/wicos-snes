// A spare signaling room is paired privately over the established data channel.
// Only the guest key travels to the guest. No invitation or key is saved to disk.
let duo=null;
const badge=by("latency");
const leaveLabel=host=>host?"Fechar sala":"Sair da sala";
function sendD(d,type,value) {
  if (duo!==d || d.ch.readyState!=="open" || d.ch.bufferedAmount>16384) return false;
  try { d.ch.send(JSON.stringify({type,value})); return true; } catch {return false;}
}
function releaseTicket(t) {
  if(t) api.signal(t.url,{action:"close",code:t.code,key:t.key}).catch(()=>{});
}
function endDuo(notify=true) {
  if (!duo) return;
  const d=duo;
  if (notify) sendD(d,"bye");
  duo=null;
  clearInterval(d.timer);
  releaseTicket(d.ticket);
  by("duo").hidden=true;
  by("online").textContent="Online";
  if (by("duoLog")) { if(modal.open)modal.close();content.replaceChildren(); }
}
function leaveDuo(message) {
  const host=!guest;
  if (modal.open) modal.close();
  if (host) disconnect(); else exit();
  msg(message || (host?"Sala fechada. Você pode continuar sozinho.":"Você saiu da sala."));
}
click("leaveRoom",()=>leaveDuo());
click("duoChat",()=>chatPanel());
function addLine(d,who,text) {
  d.log.push([who,text]);
  if(d.log.length>60)d.log.shift();
  if(modal.open && by("duoLog")) paintLog(d);
  else if(who!=="Você") by("duoChat").textContent="Chat •";
}
function paintLog(d) {
  const log=by("duoLog");
  log.replaceChildren();
  if(!d.log.length)node("small","Converse com seu amigo durante a partida.",log);
  for(const [who,text] of d.log){
    const line=node("div","",log);
    node("strong",who+"  ",line);
    node("span",text,line);
  }
  log.scrollTop=log.scrollHeight;
}
function chatPanel(){
  const d=duo;
  if(!d)return;
  press.clear(); turbo=reversing=false;
  panel(d.host?"Sala · Anfitrião":"Sala · Jogador 2");
  by("duoChat").textContent="Chat";
  const tools=node("div","",content,"guardTools");
  const status=node("span","Links bloqueados · Antispam ativo",tools);
  status.setAttribute("role","status");
  const mute=action("",()=>{
    d.guard.muted=!d.guard.muted;
    refreshMute();
  },tools);
  function refreshMute(){
    mute.textContent=d.guard.muted?"Reativar chat":"Silenciar jogador";
    mute.setAttribute("aria-pressed",String(d.guard.muted));
    status.textContent=d.guard.muted?"Mensagens e pedidos silenciados":"Links bloqueados · Antispam ativo";
  }
  refreshMute();
  const log=node("div","",content);log.id="duoLog";log.setAttribute("role","log");
  paintLog(d);
  const row=node("div","",content,"duoRow");
  const input=node("input","",row);
  input.maxLength=240;input.placeholder="Mensagem para seu amigo";input.autocomplete="off";
  const submit=action("Enviar",()=>{
    if(duo!==d||!modal.open)return;
    const {text,error}=d.guard.out(input.value,performance.now());
    if(error){msg(error);input.focus();return;}
    by("notice")?.remove();
    if(!sendD(d,"chat",text))return msg("Aguarde a conexão para enviar.");
    addLine(d,"Você",text);input.value="";input.focus();
  },row);
  input.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();submit.click();}};
  const opts=node("div","",content,"duoRow");
  action("Voltar ao jogo",()=>modal.close(),opts).className="room-primary";
  action("Jogar novamente",()=>{
    if(duo!==d)return;
    if(!d.host){
      if(!d.guard.request(performance.now()))return msg("Aguarde 10 segundos entre pedidos.");
      if(sendD(d,"replay")) msg("Pedido enviado ao anfitrião.");
      return;
    }
    if(!confirm("Reiniciar o jogo para os dois? O progresso não salvo será perdido."))return;
    try{
      av=api.start(game.id);
      soundTime=clock=remote=0;next=performance.now();
      if(paused)pause();
      sendD(d,"restart");modal.close();msg("Nova partida com a mesma dupla.");
    }catch{exit();msg("Não foi possível reiniciar o jogo.");}
  },opts);
  action(leaveLabel(d.host),()=>leaveDuo(),opts).className="duoLeave";
  input.focus();
}
async function reserve(d) {
  if(!d.host || !d.url || !d.compatible || d.busy || Date.now()<d.refresh)return;
  d.busy=true;
  d.refresh=Date.now()+15000;
  let t;
  try {
    const create=await api.signal(d.url,{action:"create"});
    if(create.status!==200)return;
    t={...create.result,url:d.url};
    if(duo!==d)return;
    const join=await api.signal(d.url,{action:"join",code:t.code});
    if(join.status!==200 || duo!==d)return;
    if(!sendD(d,"ticket",{code:t.code,key:join.result.key}))return;
    releaseTicket(d.ticket); d.ticket=t;t=null;
    d.refresh=Date.now()+210000;
  } catch {} finally { d.busy=false;releaseTicket(t); }
}
function reconnect(d) {
  if(duo!==d)return;
  const t=d.ticket;
  if(!t)return leaveDuo("Conexão encerrada. Crie uma nova sala para continuar.");
  d.ticket=null;
  endDuo(false);
  disconnect();
  guest=!d.host;
  openRoom(d.host,t.code,{...t,log:d.log,guard:d.guard});
}
function tuneStream(pc) {
  for(const s of pc.getSenders()){
    if(s.track?.kind!=="video")continue;
    s.track.contentHint="motion";
    const p=s.getParameters();
    if(!p.encodings?.length)continue;
    p.encodings[0].maxBitrate=3500000;
    p.encodings[0].maxFramerate=60;
    p.degradationPreference="maintain-framerate";
    s.setParameters(p).catch(()=>{});
  }
  for(const r of pc.getReceivers()){
    if(r.track.kind==="video" && "jitterBufferTarget" in r)
      try{r.jitterBufferTarget=35;}catch{}
  }
}
function beginDuo(ch,host,session){
  const d=duo={ch,host,pendingPings:new Set(),guard:session?.retry?.guard||ChatGuard.session(),url:session?.url,log:session?.retry?.log||[],last:performance.now(),refresh:0};
  by("duo").hidden=false;
  by("online").textContent="Sala";
  by("duoChat").textContent="Chat";
  by("leaveRoom").textContent=leaveLabel(host);
  badge.textContent="Medindo…";
  tuneStream(peer);
  peer.onconnectionstatechange=()=>{
    if(duo!==d)return;
    if(peer.connectionState==="failed")reconnect(d);
    else if(peer.connectionState==="disconnected"){remote=0;badge.textContent="Reconectando…";}
  };
  function pulse(){
    if(duo!==d)return;
    const now=performance.now();
    if(d.compatible && now-d.last>4500){remote=0;badge.textContent="Reconectando…";}
    if(d.compatible && now-d.last>11500)return reconnect(d);
    if(!d.compatible && now-d.last>5000)badge.textContent="Conectado";
    for(const stamp of d.pendingPings)if(now-stamp>12000)d.pendingPings.delete(stamp);
    d.pendingPings.add(now);
    sendD(d,"ping",now);
    reserve(d);
  }
  d.timer=setInterval(pulse,1500);pulse();
}
function dataDuo(raw){
  const d=duo;
  if(!d)return;
  const packet=ChatGuard.decode(raw);
  if(!packet)return;
  const {type,value:v}=packet;
  const now=performance.now(),guard=d.guard;
  if(type==="bye"){endDuo(false);return leaveDuo(d.host?"O jogador 2 saiu da sala.":"O anfitrião fechou a sala.");}
  if(type==="ping"&&guard.pings(now))sendD(d,"pong",v);
  if(type==="pong"&&d.pendingPings.delete(v)&&now-v<=12000){
    d.last=now;d.compatible=true;
    badge.textContent=Math.round(now-v)+" ms";
    reserve(d);
  }
  if(type==="ticket"&&!d.host&&d.url&&guard.tickets(now))
    d.ticket={url:d.url,code:v.code,key:v.key};
  if(guard.muted)return;
  if(type==="chat"&&guard.attempts(now)){
    const {error,text}=guard.incoming(v,now);
    if(error){
      if(modal.open&&by("duoLog")&&guard.warn(now))msg("Uma mensagem foi bloqueada pelo filtro do chat.");
      return;
    }
    addLine(d,d.host?"Jogador 2":"Anfitrião",text);
  }
  if(type==="replay"&&d.host&&guard.notify(now)){
    addLine(d,"Jogador 2","Vamos jogar novamente?");
    msg("Pedido de revanche. Abra o chat e clique em Jogar novamente.");
  }
  if(type==="restart"&&!d.host&&guard.notify(now))msg("O anfitrião reiniciou a partida.");
}
