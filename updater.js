const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { pipeline } = require("node:stream/promises");
const current = require("./package.json").version;
const repo = "coioti/wicos-snes";
const endpoint = "https://api.github.com/repos/" + repo + "/releases/latest";
const headers = { "User-Agent": "WICOS-SNES/" + current };

function newer(version, base = current) {
  const old = base.split(".").map(Number);
  for (const [i, n] of version.split(".").map(Number).entries())
    if (n !== old[i]) return n > old[i];
  return false;
}

function candidate(release) {
  if (release.draft !== false || release.prerelease !== false) return null;
  if (!/^v(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(release.tag_name))
    throw Error("tag");
  const version = release.tag_name.slice(1);
  if (!newer(version)) return null;
  const name = "WICOS-SNES-Setup-" + version + ".exe";
  const url = "https://github.com/" + repo + "/releases/download/v" + version + "/" + name;
  const asset = release.assets.find(a => a.name === name && a.state === "uploaded");
  if (!asset || asset.browser_download_url !== url ||
      !Number.isSafeInteger(asset.size) || asset.size < 1 || asset.size > 512 * 1024 ** 2 ||
      !/^sha256:[a-f0-9]{64}$/.test(asset.digest)) throw Error("asset");
  return { version, name, url, size: asset.size, hash: asset.digest.slice(7) };
}

async function latest(request = fetch) {
  const response = await request(endpoint, { headers, redirect: "error", signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (!response.ok) throw Error("network");
  return candidate(await response.json());
}

async function download(item, dir, signal, progress, request = fetch) {
  let url = item.url;
  let response;
  for (let i = 0; i < 4; i++) {
    response = await request(url, { headers, redirect: "manual", signal });
    if (response.status === 200) break;
    if (![301,302,303,307,308].includes(response.status)) throw Error("network");
    await response.body?.cancel();
    const next = new URL(response.headers.get("location"));
    if (next.protocol !== "https:" || next.port || next.username || next.password ||
        !["release-assets.githubusercontent.com","objects.githubusercontent.com"].includes(next.hostname))
      throw Error("redirect");
    url = next.href;
  }
  if (response.status !== 200 || !response.body) throw Error("network");
  const file = path.join(dir, item.name);
  let bytes = 0, last = -1;
  await pipeline(response.body, async function* (source) {
    for await (const chunk of source) {
      bytes += chunk.length;
      if (bytes > item.size) throw Error("size");
      const pct = Math.floor(100 * bytes / item.size);
      if (pct !== last) progress(last = pct);
      yield chunk;
    }
  }, fs.createWriteStream(file + ".part", {flags:"wx"}), {signal});
  if (bytes !== item.size) throw Error("size");
  await verify(file + ".part", item.hash);
  if (process.platform === "win32")
    await fs.promises.writeFile(file + ".part:Zone.Identifier", "[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=" + item.url + "\r\n");
  await fs.promises.rename(file + ".part", file);
  return file;
}

async function verify(file, expected) {
  const hash = crypto.createHash("sha256");
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  if (hash.digest("hex") !== expected) throw Error("hash");
}

function register(w, { app, ipcMain, shell, dialog }) {
  let item, controller, busy = false;
  const valid = e => e.sender === w.webContents && e.senderFrame === w.webContents.mainFrame;
  ipcMain.on("update-stop", e => { if (valid(e)) controller?.abort(); });
  w.webContents.once("destroyed", () => controller?.abort());
  ipcMain.handle("update", async (e, action) => {
    if (!valid(e) || busy) return { state:"busy" };
    busy = true;
    let dir;
    try {
      if (action === "check") {
        item = null;
        item = await latest();
        return item ? { state:"available", version:item.version, size:item.size } : { state:"current" };
      }
      if (action !== "download" || !item || process.platform !== "win32") return {state:"error"};
      controller = new AbortController();
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(15 * 60 * 1000)]);
      dir = await fs.promises.mkdtemp(path.join(app.getPath("temp"),"wicos-update-"));
      const file = await download(item, dir, signal, n => {
        if (!w.isDestroyed()) w.webContents.send("update-progress", n);
      });
      signal.throwIfAborted();
      const answer = await dialog.showMessageBox(w, {
        type:"question", title:"Atualizar WICOS SNES",
        message:"Fechar o WICOS SNES e abrir o instalador " + item.version + "?",
        detail:"Fonte: github.com/coioti/wicos-snes\nSHA-256 conferido com o GitHub. A assinatura do editor não foi verificada. Conclua a instalação no assistente do Windows.",
        buttons:["Agora não","Fechar e instalar"], defaultId:0, cancelId:0
      });
      if (answer.response !== 1) return {state:"cancelled"};
      await verify(file, item.hash);
      signal.throwIfAborted();
      if (await shell.openPath(file)) throw Error("launch");
      dir = null;
      app.quit();
      return {state:"opening"};
    } catch (err) {
      if (controller?.signal.aborted) return {state:"cancelled"};
      return {state:["hash","asset","redirect","tag","size"].includes(err.message) ? "invalid" :
        err.message === "launch" ? "launch" : "error"};
    } finally {
      controller = null;
      if (dir) await fs.promises.rm(dir,{recursive:true,force:true}).catch(()=>{});
      busy = false;
    }
  });
}
module.exports = { register, candidate, latest, download, verify, newer };
