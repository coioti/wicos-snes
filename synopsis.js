// Só consulta títulos públicos encontrados no catálogo, nunca o caminho ou nome da ROM do usuário.
const { allowed } = require("./catalog");
function normalize(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}
async function search(title, request) {
  if (!allowed.has(title)) return null;
  const original = title
    .split(" (")[0]
    .replace(/^(.*), The$/, "The $1")
    .replace(/ - /g, ": ");
  const options = [original, original + " (jogo eletrônico)"];
  for (const query of options) {
    try {
      const url =
        "https://pt.wikipedia.org/api/rest_v1/page/summary/" +
        encodeURIComponent(query.replaceAll(" ", "_"));
      const res = await request(url, {
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(5500),
        headers: { "Api-User-Agent": "WICOS-SNES/0.4 (desktop SNES library)" },
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (
        data.type !== "standard" ||
        !Number.isSafeInteger(data.pageid) ||
        !data.extract
      )
        continue;
      const plain = data.title.split(" (")[0];
      if (
        normalize(plain) !== normalize(original) ||
        !/(jogo eletrônico|videogame|videojogo|super nintendo|\bSNES\b|super famicom)/i.test(
          data.extract,
        )
      )
        continue;
      const text = data.extract.replace(/\s+/g, " ").trim();
      return {
        page: data.pageid,
        text:
          text.length > 420
            ? text.slice(0, 417).replace(/\s+\S*$/, "") + "…"
            : text,
      };
    } catch {}
  }
  return null;
}
module.exports = { search };
