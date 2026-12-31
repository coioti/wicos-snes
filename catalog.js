const fs = require("fs"),
  path = require("path"),
  crypto = require("crypto");
const [games, boxes] = JSON.parse(
  require("zlib").gunzipSync(
    fs.readFileSync(path.join(__dirname, "catalog.json.gz")),
  ),
);
const hashes = new Map(),
  names = new Map(),
  covers = new Map();
function clean(n) {
  return n
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}
function base(n) {
  return clean(
    n
      .replace(/\s*[([][^)\]]*[)\]]/g, "")
      .replace(/, the$/i, "")
      .replace(/^the /i, ""),
  );
}
function group(map, n, item) {
  let key = base(n);
  if (!key) return;
  let a = map.get(key) || [];
  a.push(item);
  map.set(key, a);
}
for (let row of games) {
  hashes.set(row[0], row);
  group(names, row[1], row);
}
for (let n of boxes) group(covers, n, n);
function rank(n, query) {
  if (n === query) return 200;
  if (clean(n) === clean(query)) return 150;
  const region = query
    .match(/\((Japan|USA|Europe|Brazil|J|U|E)\)/i)?.[1]
    ?.toLowerCase();
  const match = { u: "usa", j: "japan", e: "europe" }[region] || region;
  return (
    (match && n.toLowerCase().includes("(" + match + ")") ? 60 : 0) +
    (/\(USA\)/.test(n) ? 12 : /\(Europe\)/.test(n) ? 6 : 0) -
    (/\((Beta|Proto|Sample|Demo|Hack|Unl)/i.test(n) ? 40 : 0) -
    n.length / 500
  );
}
function best(arr, q, field) {
  return arr?.reduce((a, b) =>
    rank(field(a), q) >= rank(field(b), q) ? a : b,
  );
}
const genres = {
  Action: "Ação",
  Sports: "Esportes",
  "Role-playing (RPG)": "RPG",
  Platform: "Plataforma",
  Strategy: "Estratégia",
  Racing: "Corrida",
  Board: "Tabuleiro",
  Puzzle: "Quebra-cabeça",
  Fighting: "Luta",
  Shooter: "Tiro",
  Adventure: "Aventura",
  Simulation: "Simulação",
  Educational: "Educativo",
  Compilation: "Coletânea",
  Card: "Cartas",
  Various: "Diversos",
  Gambling: "Jogos de azar",
  "Sports with Animals": "Esportes com animais",
  "Hunting and Fishing": "Caça e pesca",
  Adult: "Adulto",
  "Casual Game": "Casual",
  "Music / Dancing": "Música e dança",
  "Lightgun Shooter": "Tiro com pistola",
};
function identify(hash, name) {
  const exact = hashes.get(hash),
    row = exact || best(names.get(base(name)), name, (x) => x[1]);
  if (!row) return null;
  const [, title, year, genre, region, developer, publisher, players] = row;
  const art = best(covers.get(base(title)), title, (x) => x);
  return {
    title,
    year,
    genre: genres[genre] || genre,
    region:
      {
        USA: "EUA",
        Europe: "Europa",
        Japan: "Japão",
        World: "Mundial",
        Brazil: "Brasil",
      }[region] || region,
    developer,
    publisher,
    players,
    art,
    exact: !!exact,
  };
}
function lookup(bytes, name) {
  return identify(crypto.createHash("sha1").update(bytes).digest("hex"), name);
}
const valid = new Set(boxes);
const scenes = new Map(),
  titles = new Map(),
  allowed = new Set(games.map((g) => g[1]));
const entries = JSON.parse(
  require("zlib").gunzipSync(
    fs.readFileSync(path.join(__dirname, "scenes.json.gz")),
  ),
);
for (const n of entries[0]) group(scenes, n, n);
for (const n of entries[1]) group(titles, n, n);
async function download(name, request, kind = "box") {
  let folder = "Named_Boxarts";
  if (kind === "box") {
    if (!valid.has(name)) return null;
  } else {
    if (!allowed.has(name)) return null;
    const index = kind === "scene" ? scenes : titles;
    folder = kind === "scene" ? "Named_Snaps" : "Named_Titles";
    name = best(index.get(base(name)), name, (x) => x);
    if (!name) return null;
  }
  const file = encodeURIComponent(name + ".png").replace(
    /[()']/g,
    (c) => "%" + c.charCodeAt(0).toString(16),
  );
  for (let root of [
    "https://thumbnails.libretro.com/Nintendo%20-%20Super%20Nintendo%20Entertainment%20System/Named_Boxarts/",
    "https://raw.githubusercontent.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System/master/Named_Boxarts/",
  ]) {
    try {
      const res = await request(root.replace("Named_Boxarts", folder) + file, {
        signal: AbortSignal.timeout(12000),
        redirect: "error",
        credentials: "omit",
      });
      if (!res.ok || Number(res.headers.get("content-length")) > 5000000)
        continue;
      const chunks = [];
      let size = 0;
      for await (const part of res.body) {
        size += part.length;
        if (size > 5000000) throw Error("Imagem muito grande");
        chunks.push(part);
      }
      let b = Buffer.concat(chunks);
      if (
        b.length > 32 &&
        b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
        b.readUInt32BE(16) * b.readUInt32BE(20) < 16000000
      )
        return b;
    } catch {}
  }
  return null;
}
module.exports = { lookup, identify, download, allowed };
