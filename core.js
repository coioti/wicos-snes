const k = require("koffi"),
  path = require("path");
const lib = k.load(
  path.join(
    __dirname,
    "bsnes_libretro." + (process.platform === "win32" ? "dll" : "so"),
  ),
);
const fn = (name, r = "void", args = []) => lib.func("retro_" + name, r, args);
let video,
  audio = [],
  keys = [0, 0],
  refs = [];
function bind(name, r, args, cb) {
  const type = k.pointer(k.proto(r, args));
  const p = k.register(cb, type);
  refs.push(p);
  fn("set_" + name, "void", [type])(p);
}
bind("environment", "bool", ["uint", "void*"], (cmd, data) =>
  cmd === 10 ? k.decode(data, "uint") === 1 : false,
);
bind(
  "video_refresh",
  "void",
  ["void*", "uint", "uint", "size_t"],
  (p, w, h, stride) => {
    if (!p || w > 2048 || h > 1920) return;
    const b = Buffer.from(k.decode(p, "uint8", h * stride)),
      v = new Uint8ClampedArray(w * h * 4);
    for (let y = 0, j = 0; y < h; y++)
      for (let x = 0, i = y * stride; x < w; x++, i += 4) {
        v[j++] = b[i + 2];
        v[j++] = b[i + 1];
        v[j++] = b[i];
        v[j++] = 255;
      }
    video = { v, w, h };
  },
);
bind("audio_sample", "void", ["int16", "int16"], (l, r) => audio.push(l, r));
bind("audio_sample_batch", "size_t", ["void*", "size_t"], (p, n) => {
  if (n && n < 65536) {
    let a = new Int16Array(k.decode(p, "int16", n * 2));
    for (let x of a) audio.push(x);
  }
  return n;
});
bind("input_poll", "void", [], () => {});
bind("input_state", "int16", ["uint", "uint", "uint", "uint"], (p, d, i, id) =>
  id === 256 ? keys[p] || 0 : (keys[p] >> id) & 1,
);
const info = k.struct({
  path: "str",
  data: "void*",
  size: "size_t",
  meta: "str",
});
const run = fn("run"),
  size = fn("serialize_size", "size_t"),
  save = fn("serialize", "bool", ["void*", "size_t"]),
  restore = fn("unserialize", "bool", ["void*", "size_t"]);
fn("init")();
module.exports = {
  load(file) {
    if (
      !fn("load_game", "bool", [k.pointer(info)])({
        path: file.replaceAll("\\", "/"),
        data: null,
        size: 0,
        meta: null,
      })
    )
      throw Error("Falha ao abrir ROM");
    const av = Buffer.alloc(40);
    fn("get_system_av_info", "void", ["void*"])(av);
    return { fps: av.readDoubleLE(24), rate: av.readDoubleLE(32) };
  },
  frame(pads) {
    keys = pads;
    audio = [];
    run();
    return { ...video, a: new Int16Array(audio) };
  },
  state() {
    let n = size();
    if (!n || n > 32000000) throw Error("Estado indisponível");
    let b = Buffer.alloc(n);
    if (!save(b, n)) throw Error("Erro ao salvar");
    return b;
  },
  restore(b) {
    return b.length === size() && restore(b, b.length);
  },
  close() {
    fn("unload_game")();
  },
};
