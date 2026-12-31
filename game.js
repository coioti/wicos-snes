const canvas = $("canvas"),
  ctx = canvas.getContext("2d", { alpha: false }),
  buffer = document.createElement("canvas"),
  buf = buffer.getContext("2d");
let ac,
  gain,
  streamOut,
  game,
  av,
  paused = false,
  next = 0,
  soundTime = 0,
  full = false,
  press = new Set(),
  reversing = false,
  turbo = false,
  clock = 0;
let guest = false,
  remote = 0,
  channel,
  peer;
function keyboard(n) {
  return db.keys[n].reduce(
    (mask, key, i) => mask | (press.has(key) ? 1 << i : 0),
    0,
  );
}
function pad(n) {
  let bits = keyboard(n),
    joy = Array.from(navigator.getGamepads()).filter(Boolean)[n];
  if (!joy) return bits;
  db.pads[n].forEach((key, i) => {
    if (joy.buttons[key]?.pressed) bits |= 1 << i;
  });
  if (joy.axes[0] < -0.55) bits |= 64;
  if (joy.axes[0] > 0.55) bits |= 128;
  if (joy.axes[1] < -0.55) bits |= 16;
  if (joy.axes[1] > 0.55) bits |= 32;
  return bits;
}
setInterval(() => {
  const pads = Array.from(navigator.getGamepads()).filter(Boolean);
  by("status").textContent = pads.length
    ? pads.length === 1
      ? "Controle conectado"
      : "Controles conectados · " + pads.length
    : "Teclado ativo";
  by("dot").style.background = pads.length ? "#58e77b" : "";
  if (remap?.kind === "pads") {
    let b = pads[selected]?.buttons.findIndex((b) => b.pressed);
    if (b >= 0) {
      db.pads[selected][remap.i] = b;
      persist();
      remap = null;
      controls();
    }
  }
}, 90);
function audio(a) {
  if (!ac || !a?.length || !db.volume) return;
  if (soundTime > ac.currentTime + 0.14) return;
  let b = ac.createBuffer(2, a.length / 2, av.rate);
  for (let c = 0; c < 2; c++) {
    let plane = b.getChannelData(c);
    for (let i = 0; i < plane.length; i++) plane[i] = a[2 * i + c] / 32768;
  }
  const s = ac.createBufferSource();
  s.buffer = b;
  s.connect(gain);
  if (soundTime < ac.currentTime) soundTime = ac.currentTime + 0.035;
  s.start(soundTime);
  soundTime += b.duration;
}
function filter() {
  by("screen").className = db.effect || "";
  by("filter").classList.toggle("on", db.effect === "crt");
}
function draw({ v, w, h, a }) {
  if (!v) return;
  if (buffer.width !== w || buffer.height !== h) {
    buffer.width = w;
    buffer.height = h;
  }
  buf.putImageData(new ImageData(new Uint8ClampedArray(v), w, h), 0, 0);
  let height = db.res || h,
    width = db.res ? (height * 4) / 3 : w;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.imageSmoothingEnabled = db.effect === "smooth";
  ctx.drawImage(buffer, 0, 0, width, height);
  if (!turbo && !reversing) audio(a);
}
function start(g, slot) {
  if (modal.open) modal.close();
  try {
    av = api.start(g.id);
    if (slot !== undefined) api.restore(slot);
    if (!ac) {
      ac = new AudioContext();
      gain = ac.createGain();
      gain.connect(ac.destination);
      streamOut = ac.createMediaStreamDestination();
      gain.connect(streamOut);
    }
    ac.resume();
    gain.gain.value = db.volume / 100;
    soundTime = 0;
    game = g;
    g.last = Date.now();
    g.seconds ??= 0;
    g.saves ??= {};
    persist();
    by("player").hidden = false;
    by("pause").textContent = "Pausar";
    paused = false;
    filter();
    next = performance.now();
    clock = 0;
    earn(0);
  } catch (e) {
    api.close();
    game = null;
    msg("Falha ao iniciar. " + e.message);
  }
}
function save(n = +by("slot").value) {
  if (!game) return;
  try {
    api.save(n);
    game.saves[n] = Date.now();
    persist();
    if (n) {
      earn(3);
      msg("Salvo no slot " + n);
    }
  } catch (e) {
    msg(e.message);
  }
}
function restore() {
  if (!game) return;
  try {
    api.restore(+by("slot").value);
    msg("Estado restaurado");
  } catch (e) {
    msg(e.message);
  }
}
function fullscreen() {
  full = !full;
  document.body.classList.toggle("full", full);
  api.win("full");
}
function exit() {
  if (full) fullscreen();
  if (game) {
    save(0);
    api.close();
    game = null;
  }
  disconnect();
  by("player").hidden = true;
  press.clear();
  turbo = reversing = false;
  render();
}
function pause() {
  if (!game) return;
  paused = !paused;
  by("pause").textContent = paused ? "Retomar" : "Pausar";
  next = performance.now();
}
function loop() {
  if (!game || paused) return;
  let now = performance.now();
  if (now < next) return;
  if (now - next > 80) next = now;
  try {
    let a = modal.open ? 0 : pad(0),
      b = channel?.readyState === "open" ? remote : pad(1);
    let frame = api.frame(a, b, turbo, reversing);
    draw(frame);
    if (reversing) earn(4);
    next += 1000 / av.fps;
    if (++clock >= Math.round(av.fps)) {
      clock = 0;
      game.seconds++;
      if (game.seconds >= 600) earn(5);
      if (game.seconds % 60 === 0) save(0);
    }
  } catch (e) {
    pause();
    msg("Emulação pausada. " + e.message);
  }
}
setInterval(loop, 4);
click("pause", pause);
click("save", () => save());
click("restore", restore);
click("exit", exit);
click("full", fullscreen);
click("filter", () => {
  db.effect = db.effect === "crt" ? undefined : "crt";
  filter();
  persist();
});
click("online", () => network(true));
function hold(id, fn) {
  const b = by(id);
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    fn(true);
  };
  b.onlostpointercapture = () => fn(false);
}
hold("fast", (v) => (turbo = v));
hold("back", (v) => (reversing = v));
window.onkeydown = (e) => {
  if ((e.ctrlKey && e.code === "KeyR") || e.code === "F5") e.preventDefault();
  if (modal.open) {
    if (remap?.kind === "keys" && e.code !== "Escape") {
      e.preventDefault();
      if (["Tab", "KeyR", "Space", "F5", "F8", "F11"].includes(e.code))
        return msg("Tecla reservada.");
      db.keys[selected][remap.i] = e.code;
      persist();
      remap = null;
      controls();
    }
    return;
  }
  if (!game && !guest) return;
  if (e.code==="F2" && duo){ e.preventDefault(); if(!e.repeat) chatPanel(); return; }
  e.preventDefault();
  if (e.repeat) return;
  press.add(e.code);
  if (e.code === "Escape") return full ? fullscreen() : exit();
  if (e.code === "F11") return fullscreen();
  if (e.code === "KeyR") reversing = true;
  if (e.code === "Tab") turbo = true;
  if (e.code === "Space") pause();
  if (e.code === "F5") save();
  if (e.code === "F8") restore();
};
window.onkeyup = (e) => {
  press.delete(e.code);
  if (e.code === "KeyR") reversing = false;
  if (e.code === "Tab") turbo = false;
};
window.onblur = () => {
  press.clear();
  turbo = reversing = false;
};
window.addEventListener("beforeunload", () => {
  if (game) {
    save(0);
    api.close();
    game = null;
  }
});
