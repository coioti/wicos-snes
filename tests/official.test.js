const {test} = require("node:test"), assert = require("node:assert/strict");
const open = require("../official");
test("somente os oito destinos oficiais podem ser abertos", async () => {
  const urls=[], shell={openExternal: async u => urls.push(u)};
  for (const key of ["home","trailer","download","news","help","status","support","english"])
    assert.equal(await open(shell,key),true);
  assert.deepEqual(urls,["/","/#trailer","/download","/novidades","/suporte","/status","/apoiar","/en/"].map(p=>"https://wicos.online"+p));
  for (const key of ["constructor","__proto__","https://example.org","file:///bad","home/","",null,{},["home"]])
    assert.equal(await open(shell,key),false);
  assert.equal(urls.length,8);
});
test("falha do navegador é repassada à interface", async () => {
  assert.equal(await open({openExternal: async () => {throw Error()}}, "home"), false);
});
