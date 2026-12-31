const assert = require("node:assert/strict");
const c = require("./catalog");
const m = c.identify("6b47bb75d16514b6a476aa0c73a683a2a4c18765", "renomeado");
assert.equal(m.title, "Super Mario World (USA)");
assert.equal(m.year, 1991);
assert.equal(m.genre, "Plataforma");
assert.equal(m.players, 2);
assert.equal(c.identify(null, "Super Mario World [PT-BR]").art, m.art);
assert.equal(c.identify(null, "Arquivo desconhecido 738382"), null);
assert.equal(c.identify(null, "Donkey Kong Country (Europe)").region, "Europa");
async function test() {
  assert.equal(
    await c.download("../foo", () => {
      throw Error("invalid");
    }),
    null,
  );
  if (process.argv.includes("--online")) {
    const image = await c.download(m.art, fetch);
    assert(image?.length > 5000);
    console.log("PNG", image.length);
  }
  console.log("Catálogo OK");
}
test();
