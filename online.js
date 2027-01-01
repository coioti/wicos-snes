// O anfitrião roda a ROM. O convidado envia somente o estado do controle 2.
let sendTimer;
function disconnect() {
  endDuo();
  stopRoom();
  clearInterval(sendTimer);
  if (peer) {
    peer.onconnectionstatechange = null;
    for(const sender of peer.getSenders()) if(sender.track?.kind==="video")sender.track.stop();
    peer.close();
  }
  peer = channel = null;
  remote = 0;
  guest = false;
  $("video").srcObject = null;
  $("video").hidden = true;
  canvas.hidden = false;
  for (let id of ["slot", "pause", "save", "restore", "back", "fast", "online"])
    by(id).hidden = false;
}
function wire(ch, host) {
  if(channel || ch.label!=="player2"){ch.close();return;}
  const packetLimit=ChatGuard.limiter(600,3000);
  const excessive=ChatGuard.limiter(8,5000);
  channel = ch;
  ch.onopen = () => {
    if (channel !== ch) return;
    const session=room;
    stopRoom();
    if (modal.open) modal.close();
    if (!host) {
      guest = true;
      by("player").hidden = false;
      canvas.hidden = true;
      $("video").hidden = false;
      for (let id of [
        "slot",
        "pause",
        "save",
        "restore",
        "back",
        "fast",
        "online",
      ])
        by(id).hidden = true;
      sendTimer = setInterval(() => {
        if (ch.readyState === "open" && ch.bufferedAmount < 512)
          ch.send(String(modal.open ? 0 : pad(0)));
      }, 16);
    }
    beginDuo(ch,host,session);
    earn(6);
    msg(session?.retry?"Dupla reconectada":"Dupla conectada · F2 para conversar");
  };
  ch.onmessage = (e) => {
    if (channel!==ch)return;
    const now=performance.now();
    if(!packetLimit(now)||typeof e.data!=="string"||e.data.length>1800){
      if(duo&&!excessive(now))leaveDuo("Sala encerrada por excesso de dados.");
      return;
    }
    if(host && /^\d{1,4}$/.test(e.data) && Number(e.data)<=4095) remote=Number(e.data);
    else dataDuo(e.data);
  };
  ch.onclose = () => {
    if (channel !== ch) return;
    remote = 0;
    if(duo)return reconnect(duo);
    if (guest) exit();
    else disconnect();
    msg("Conexão encerrada");
  };
}
async function local(pc) {
  await pc.setLocalDescription();
  if (pc.iceGatheringState !== "complete")
    await new Promise((done) => {
      let t = setTimeout(done, 6500);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === "complete") {
          clearTimeout(t);
          done();
        }
      };
    });
  return pc.localDescription.toJSON();
}

class CodeError extends Error {}
const codeNames = { offer: "CONVITE", answer: "RESPOSTA" };
const brokenCode = "Código incompleto ou alterado. Copie a mensagem inteira pelo botão e envie em particular.";
async function encodeCode(description, session) {
  if (!session) return btoa(JSON.stringify(description)); // Convite antigo
  const data = new Blob([description.sdp]).stream().pipeThrough(new CompressionStream("gzip"));
  const bytes = new Uint8Array(await new Response(data).arrayBuffer());
  const body = btoa(String.fromCharCode(...bytes)).replaceAll("+","-").replaceAll("/","_");
  return "WICOS-" + codeNames[description.type] + "." + session + "." + body;
}
async function parseCode(code, type, expected) {
  if (!code.trim()) throw new CodeError(type === "offer" ?
    "Cole o convite enviado pelo anfitrião." : "Aguarde o jogador 2 gerar a resposta e cole aqui.");
  if (code.length > 100000) throw new CodeError(brokenCode);
  const raw = code.replace(/[\s\u200B-\u200D\uFEFF]/g, "");
  let obj, session = null;
  try {
    if (raw.startsWith("WICOS-")) {
      const parts = /^WICOS-(CONVITE|RESPOSTA)\.([0-9a-f]{16})\.([A-Za-z0-9_-]+={0,2})$/.exec(raw);
      if (!parts) throw Error();
      session = parts[2];
      const bytes = Uint8Array.from(atob(parts[3].replaceAll("-","+").replaceAll("_","/")), c => c.charCodeAt(0));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      let sdp = "";
      for await (const chunk of stream.pipeThrough(new TextDecoderStream())) {
        if (sdp.length + chunk.length > 64000) throw Error();
        sdp += chunk;
      }
      obj = {type: parts[1] === "CONVITE" ? "offer" : "answer", sdp};
    } else obj = JSON.parse(atob(raw));
    if (!["offer","answer"].includes(obj.type) || typeof obj.sdp !== "string" ||
        obj.sdp.length > 64000 || !obj.sdp.startsWith("v=0") || !obj.sdp.includes("m=application")) throw Error();
  } catch { throw new CodeError(brokenCode); }
  if (obj.type !== type) throw new CodeError(type === "answer" ?
    "Você colou um convite. Peça ao jogador 2 para clicar em Gerar resposta e depois em Copiar resposta." :
    "Você colou uma resposta. Para entrar, peça o convite do anfitrião.");
  if (type === "answer" && expected !== session)
    throw new CodeError("Esta resposta não corresponde ao convite aberto. Envie o convite atual e peça outra resposta.");
  return { description: {type, sdp:obj.sdp}, session };
}

function manualNetwork(host) {
  panel(host ? "Online · Anfitrião" : "Online · Jogador 2");
  if (peer && channel?.readyState === "open") {
    action("Encerrar sessão", () => { disconnect(); modal.close(); });
    return;
  }
  disconnect();
  const box = node("div", "", content, "net-panel");
  const guide = node("p", host ?
    "Crie um convite para o jogador 2. Mantenha esta janela aberta." :
    "Cole o convite do anfitrião abaixo. Para hospedar, abra um jogo e clique em Online.", box);
  node("small", "Use a versão 0.4.8 nos dois PCs. WebRTC com STUN do Google pode revelar seu IP. Troque códigos em particular.", box);
  const output = node("div", "", box);
  output.hidden = true;
  node("strong", host ? "1 · Seu convite" : "2 · Sua resposta", output);
  const out = node("textarea", "", output);
  out.readOnly = true;
  out.setAttribute("aria-label",host ? "Seu convite" : "Sua resposta");
  const copy = action(host ? "Copiar convite" : "Copiar resposta", async () => {
    try {
      await navigator.clipboard.writeText(out.value);
      copy.textContent = host ? "Convite copiado ✓" : "Resposta copiada ✓";
    } catch {
      out.focus();
      out.select();
      msg("Código selecionado. Pressione Ctrl+C para copiar.");
    }
  }, output);
  const entry = node("div", "", box);
  entry.hidden = host;
  const title = host ? "Resposta do convidado" : "Convite recebido";
  node("strong", (host ? "2 · " : "1 · ") + title, entry);
  const input = node("textarea", "", entry);
  input.setAttribute("aria-label",title);
  input.placeholder = host ? "Cole aqui a RESPOSTA do jogador 2" : "Cole aqui o CONVITE do anfitrião";
  input.spellcheck = false;
  input.oninput = () => by("notice")?.remove();
  let pc, session, waiting = false;
  const active = () => box.isConnected && modal.open && pc === peer;
  const b = action(host ? "Criar convite" : "Gerar resposta", async () => {
    b.disabled = true;
    by("notice")?.remove();
    try {
      if (waiting) {
        const answer = await parseCode(input.value, "answer", session);
        if (!active()) return;
        await pc.setRemoteDescription(answer.description);
        if (!active()) return;
        b.textContent = "Conectando…";
        entry.hidden = true;
        guide.textContent = "Resposta aceita. Aguardando conexão direta…";
        watch();
        return;
      }
      const offer = host ? null : await parseCode(input.value, "offer");
      if (!box.isConnected || !modal.open) return;
      session = host ? crypto.randomUUID().replaceAll("-","").slice(0,16) : offer.session;
      b.textContent = host ? "Criando convite…" : "Gerando resposta…";
      pc = peer = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
      const current = pc;
      pc.onconnectionstatechange = () => {
        if (peer !== current || current.connectionState !== "failed") return;
        if (guest) exit();
        else disconnect();
        msg("A rede não permitiu a conexão direta. Feche a janela e tente com outro convite ou outra rede.");
      };
      if (host) {
        for (const tr of [...canvas.captureStream(60).getVideoTracks(), ...streamOut.stream.getAudioTracks()])
          pc.addTrack(tr);
        wire(pc.createDataChannel("player2"), true);
      } else {
        const stream = new MediaStream();
        $("video").srcObject = stream;
        pc.ontrack = e => stream.addTrack(e.track);
        pc.ondatachannel = e => { if (current === peer) wire(e.channel, false); };
        await pc.setRemoteDescription(offer.description);
      }
      const description = await local(pc);
      if (!active()) return;
      out.value = await encodeCode(description, session);
      if (!active()) return;
      output.hidden = false;
      entry.hidden = !host;
      waiting = host;
      b.disabled = !host;
      b.textContent = host ? "Conectar com a resposta" : "Aguardando anfitrião…";
      guide.textContent = host ?
        "Envie seu convite ao jogador 2. Cole abaixo somente a resposta que ele devolver. Não feche esta janela." :
        "Envie sua resposta ao anfitrião e mantenha esta janela aberta até conectar.";
      if (!description.sdp.includes("a=candidate:"))
        msg("Nenhuma rota de rede encontrada. Confira a conexão e tente novamente em outra rede.");
      if (!host) watch();
    } catch (e) {
      if (!box.isConnected || !modal.open) return;
      if (!waiting && pc && pc === peer) disconnect();
      b.disabled = false;
      b.textContent = waiting ? "Conectar com a resposta" : host ? "Criar convite" : "Gerar resposta";
      msg(e instanceof CodeError ? e.message : "Falha ao preparar a sessão. Feche e crie um convite novo nos dois PCs com a mesma versão.");
      if (!entry.hidden) { input.focus(); input.select(); }
    }
  }, box);
  function watch() {
    setTimeout(() => {
      if (active() && channel?.readyState !== "open")
        msg(host ? "Resposta recebida, mas sem conexão. A rede pode bloquear o WebRTC. Tente outra rede com um convite novo." :
          "Aguardando conexão. Confira se o anfitrião colou sua resposta e clicou em Conectar.");
    }, 30000);
  }
}
modal.addEventListener("close", () => {
  if (!modal.open && peer && !duo && channel?.readyState !== "open") disconnect();
});
