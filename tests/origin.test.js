const {test} = require("node:test"), assert = require("node:assert/strict");
const {official,preferred} = require("../room-origin");
test("migração local do antigo servidor oficial sem fallback de rede", () => {
  assert.equal(official, "https://salas.wicos.online");
  for (const u of [undefined, "", "https://sala.codexus.dev", "https://SALA.codexus.dev/", official+"/"])
    assert.equal(preferred(u),official);
});
test("preserva servidores personalizados",()=>{
  for (const u of ["https://salas.exemplo.org", "https://sala.codexus.dev.example.org", "http://127.0.0.1:32144","https://sala.codexus.dev:8443"])
    assert.equal(preferred(u),u);
});
