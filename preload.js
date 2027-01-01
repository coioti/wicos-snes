const { contextBridge, ipcRenderer: ipc } = require("electron");
const path = require("path"),
  fs = require("fs"),
  { importGames } = require("./importer");
const dir = path.join(ipc.sendSync("dir"), "Cartuchos");
fs.mkdirSync(dir, { recursive: true });
let cancelled = false,
  importing = false;
let core,
  active,
  history = [],
  ticks = 0,
  limit;
function file(id, suffix = ".sfc") {
  if (!/^[a-f0-9]{64}$/.test(id)) throw Error("Cartucho inválido");
  return path.join(dir, id + suffix);
}
function write(p, b) {
  fs.writeFileSync(p + ".tmp", b);
  fs.renameSync(p + ".tmp", p);
}
// bsnes persiste a SRAM junto ao cartucho ao descarregar o jogo.
function close() {
  if (active) {
    core.close();
    active = null;
    history = [];
  }
}
window.addEventListener("unload", close);
function slot(n) {
  if (![0, 1, 2, 3].includes(n) || !active) throw Error("Slot inválido");
  return file(active, ".save" + n);
}
contextBridge.exposeInMainWorld("api", {
  openOfficial: key => ipc.invoke("open-official", key),
  onInvite: callback => { ipc.on("room-invite",(_,code)=>callback(code)); },
  signal: (base, data) => ipc.invoke("room-signal", base, data),
  checkUpdate: channel => ipc.invoke("update","check",channel === "beta" ? "beta" : "stable"),
  cancelUpdate: () => ipc.send("update-stop"),
  async downloadUpdate(progress) {
    if (active || importing) return {state:"busy"};
    const listener = (_, value) => progress(value);
    ipc.on("update-progress", listener);
    try { return await ipc.invoke("update","download"); }
    finally { ipc.removeListener("update-progress", listener); }
  },
  remote(enabled){ipc.send("remote",enabled===true)},
  article(id) {
    ipc.send("article", id);
  },
  async feature(id, title, type) {
    if (!require("./catalog").allowed.has(title)) return null;
    const suffix = require("crypto")
      .createHash("sha256")
      .update(title)
      .digest("hex")
      .slice(0, 16);
    const text = type === "text",
      p = file(id, "." + suffix + (text ? ".pt.json" : ".scene.jpg"));
    if (fs.existsSync(p))
      return text
        ? JSON.parse(fs.readFileSync(p, "utf8"))
        : "data:image/jpeg;base64," + fs.readFileSync(p).toString("base64");
    if (text) {
      const info = await ipc.invoke("synopsis", title);
      if (info) write(p, JSON.stringify(info));
      return info;
    }
    const img =
      (await ipc.invoke("artwork", title, "scene")) ||
      (await ipc.invoke("artwork", title, "title"));
    if (!img) return null;
    write(p, Buffer.from(img));
    return "data:image/jpeg;base64," + Buffer.from(img).toString("base64");
  },
  invalidate(id) {
    fs.rmSync(file(id, ".auto.jpg"), { force: true });
  },
  async info(id, name) {
    const b = await fs.promises.readFile(file(id));
    return require("./catalog").lookup(b, name);
  },
  async art(id, name) {
    const p = file(id, ".auto.jpg");
    if (fs.existsSync(file(id, ".jpg")) || fs.existsSync(p)) return true;
    const bytes = await ipc.invoke("artwork", name);
    if (!bytes) return false;
    write(p, Buffer.from(bytes));
    return true;
  },
  cover(id, url) {
    let p = file(id, ".jpg");
    if (url) {
      if (!url.startsWith("data:image/jpeg;base64,") || url.length > 1500000)
        throw Error("Capa inválida");
      write(p, Buffer.from(url.split(",")[1], "base64"));
    }
    if (!fs.existsSync(p)) p = file(id, ".auto.jpg");
    return fs.existsSync(p)
      ? "data:image/jpeg;base64," + fs.readFileSync(p).toString("base64")
      : "";
  },
  win: (a) => ipc.send("window", a),
  cancelImport() {
    cancelled = true;
  },
  async pick(folder, progress) {
    if (importing) return null;
    importing = true;
    cancelled = false;
    try {
      const paths = await ipc.invoke(folder ? "folder" : "rom");
      if (!paths.length) return null;
      return await importGames(paths, dir, progress, () => cancelled);
    } finally {
      importing = false;
    }
  },
  start(id) {
    close();
    core ??= require("./core");
    let cart = file(id);
    if (!fs.existsSync(cart)) throw Error("Importe a ROM novamente.");
    let av = core.load(cart);
    active = id;
    ticks = 0;
    return av;
  },
  frame(a, b, fast, back) {
    if (!active) return null;
    if (back && history.length) {
      core.restore(history.length === 1 ? history[0] : history.pop());
    } else if (!back) {
      if (++ticks % 8 === 0) {
        let s = core.state();
        limit = Math.min(100, Math.floor(48000000 / s.length));
        history.push(s);
        if (history.length > limit) history.shift();
      }

      if (fast) core.frame([a, b]);
    }
    return core.frame([a, b]);
  },
  save(n) {
    write(slot(n), core.state());
  },
  restore(n) {
    const p = slot(n);
    if (!fs.existsSync(p) || !core.restore(fs.readFileSync(p)))
      throw Error("Save indisponível");
    history = [];
  },
  close,
});
