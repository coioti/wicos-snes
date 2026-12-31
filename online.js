// O anfitrião roda a ROM. O convidado envia somente o estado do controle 2.
let sendTimer;
function disconnect() {
  clearInterval(sendTimer);
  if (peer) {
    peer.onconnectionstatechange = null;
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
  channel = ch;
  ch.onopen = () => {
    if (channel !== ch) return;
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
        if (ch.readyState === "open" && ch.bufferedAmount < 2048)
          ch.send(String(pad(0)));
      }, 16);
    }
    earn(6);
    msg("Dupla conectada");
  };
  ch.onmessage = (e) => {
    if (host && /^\d{1,4}$/.test(e.data)) remote = Number(e.data) & 4095;
  };
  ch.onclose = () => {
    if (channel !== ch) return;
    remote = 0;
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
  return btoa(JSON.stringify(pc.localDescription));
}
function parseCode(code, type) {
  let obj = JSON.parse(atob(code.trim()));
  if (
    obj.type !== type ||
    typeof obj.sdp !== "string" ||
    obj.sdp.length > 64000
  )
    throw Error("Código inválido");
  return obj;
}
function network(host) {
  panel("Jogar online · Beta");
  if (peer) {
    action("Encerrar sessão", () => {
      disconnect();
      modal.close();
    });
    if (channel?.readyState === "open") return;
    disconnect();
  }
  node(
    "p",
    host
      ? "Compartilhe o convite e cole a resposta do jogador 2. Mantenha esta janela aberta até conectar."
      : "Para hospedar, abra um jogo e clique em Online. Para entrar como jogador 2, cole o convite e envie a resposta ao anfitrião.",
    content,
  );
  node(
    "small",
    "Conexão direta WebRTC com STUN do Google. Pode revelar seu IP ao outro jogador. Troque códigos apenas com pessoas de confiança. Algumas redes impedem a conexão.",
    content,
  );
  let input = node("textarea", "", content);
  input.placeholder = host ? "Resposta do convidado" : "Convite recebido";
  let out = node("textarea", "", content);
  out.readOnly = true;
  out.hidden = true;
  let ready = false;
  let b = action(host ? "Criar convite" : "Gerar resposta", async () => {
    b.disabled = true;
    try {
      if (ready) {
        await peer.setRemoteDescription(parseCode(input.value, "answer"));
        b.textContent = "Conectando…";
        return;
      }
      let offer = host ? null : parseCode(input.value, "offer");
      disconnect();
      const pc = (peer = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
      }));
      pc.onconnectionstatechange = () => {
        if (peer === pc && pc.connectionState === "failed") {
          if (guest) exit();
          else disconnect();
          msg("Conexão falhou. Feche e tente novamente.");
        }
      };
      if (host) {
        for (let tr of [
          ...canvas.captureStream(60).getVideoTracks(),
          ...streamOut.stream.getAudioTracks(),
        ])
          pc.addTrack(tr);
        wire(pc.createDataChannel("player2"), true);
      } else {
        let stream = new MediaStream();
        $("video").srcObject = stream;
        pc.ontrack = (e) => stream.addTrack(e.track);
        pc.ondatachannel = (e) => wire(e.channel, false);
        await pc.setRemoteDescription(offer);
      }
      out.value = await local(pc);
      out.hidden = false;
      out.select();
      if (host) {
        ready = true;
        b.disabled = false;
        b.textContent = "Conectar com a resposta";
      } else b.textContent = "Aguardando anfitrião…";
      action("Selecionar código para copiar (Ctrl+C)", () => out.select());
    } catch (e) {
      b.disabled = false;
      msg("Não foi possível conectar. Confira o código. " + e.message);
    }
  });
}
modal.addEventListener("close", () => {
  if (peer && channel?.readyState !== "open") disconnect();
});
