// Lê somente bytes de cartuchos. Nomes internos de um ZIP nunca viram caminhos de saída.
const fs = require("node:fs/promises"),
  path = require("node:path"),
  crypto = require("node:crypto");
const { crc32 } = require("node:zlib"),
  { openPromise } = require("yauzl");
const LIMIT = 16 * 1024 * 1024 + 512;
const isRom = (n) => /\.(smc|sfc)$/i.test(n);
async function importGames(
  paths,
  dir,
  progress = () => {},
  stop = () => false,
) {
  const list = new Map(),
    stats = {
      scanned: 0,
      errors: 0,
      duplicates: 0,
      empty: 0,
      cancelled: false,
    };
  let last = 0;
  function notify() {
    if (Date.now() - last > 180) {
      last = Date.now();
      progress({ ...stats, found: list.size });
    }
  }
  async function store(name, b) {
    if (b.length % 1024 === 512) b = b.subarray(512);
    if (b.length < 32768 || b.length > LIMIT || b.length % 1024)
      throw Error("ROM inválida");
    const id = crypto.createHash("sha256").update(b).digest("hex");
    if (list.has(id)) {
      stats.duplicates++;
      return;
    }
    const file = path.join(dir, id + ".sfc");
    try {
      await fs.access(file);
    } catch {
      const temp = file + ".import";
      try {
        await fs.writeFile(temp, b);
        await fs.rename(temp, file);
      } finally {
        await fs.rm(temp, { force: true });
      }
    }
    list.set(id, { name: path.parse(name).name.slice(0, 255), id });
  }
  async function archive(file) {
    const z = await openPromise(file, { autoClose: false });
    let count = 0;
    try {
      for await (const entry of z.eachEntry()) {
        if (stop()) break;
        if (
          !isRom(entry.fileName) ||
          /(^|\/)__MACOSX\//i.test(entry.fileName) ||
          path.basename(entry.fileName).startsWith("._")
        )
          continue;
        count++;
        stats.scanned++;
        notify();
        try {
          if (
            entry.isEncrypted() ||
            entry.uncompressedSize > LIMIT ||
            entry.uncompressedSize < 32768 ||
            entry.compressedSize > LIMIT + 131072
          )
            throw Error("Entrada incompatível");
          const stream = await z.openReadStreamPromise(entry);
          let parts = [],
            size = 0;
          for await (const b of stream) {
            size += b.length;
            if (size > LIMIT) throw Error("Tamanho inválido");
            parts.push(b);
          }
          const data = Buffer.concat(parts);
          if (
            data.length !== entry.uncompressedSize ||
            crc32(data) !== entry.crc32
          )
            throw Error("ZIP danificado");
          await store(entry.fileName, data);
        } catch {
          stats.errors++;
        }
      }
      if (!count && !stop()) stats.empty++;
    } finally {
      z.close();
    }
  }
  const pending = [...paths].reverse();
  while (pending.length && !stop()) {
    const p = pending.pop();
    try {
      const stat = await fs.lstat(p);
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) {
        if (path.resolve(p).toLowerCase() === path.resolve(dir).toLowerCase())
          continue;
        const entries = await fs.readdir(p, { withFileTypes: true });
        for (const e of entries.reverse())
          if (
            !e.isSymbolicLink() &&
            (e.isDirectory() || isRom(e.name) || /\.zip$/i.test(e.name))
          )
            pending.push(path.join(p, e.name));
      } else if (stat.isFile()) {
        if (/\.zip$/i.test(p)) await archive(p);
        else if (isRom(p)) {
          stats.scanned++;
          if (stat.size > LIMIT) throw Error("Tamanho inválido");
          await store(p, await fs.readFile(p));
        }
      }
    } catch {
      stats.errors++;
    }
    notify();
  }
  stats.cancelled = stop();
  return { files: [...list.values()], stats };
}
module.exports = { importGames };
