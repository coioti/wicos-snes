const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const src = fs.readFileSync("online.js", "utf8");
const {encodeCode,parseCode} = new Function("modal", src+"\nreturn {encodeCode,parseCode}")({addEventListener(){}});
const id = "1234567890abcdef";
const desc = {type:"offer",sdp:"v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n"};
test("convite compacto com espaços, quebras e caracteres invisíveis", async()=>{
  const invite = await encodeCode(desc,id);
  assert.ok(invite.startsWith("WICOS-CONVITE."));
  assert.deepEqual(await parseCode(invite.match(/.{1,18}/g).join(" \n\u200b"),"offer"),{description:desc,session:id});
  await assert.rejects(parseCode(invite,"answer",id),/colou um convite/);
  await assert.rejects(parseCode(invite.slice(0,-15),"offer"),/incompleto/);
  await assert.rejects(parseCode("","offer"),/Cole o convite/);
});
test("resposta pertence à sessão certa",async()=>{
  const answer = {...desc,type:"answer"};
  const code = await encodeCode(answer,id);
  assert.ok(code.startsWith("WICOS-RESPOSTA."));
  assert.deepEqual((await parseCode(code,"answer",id)).description,answer);
  await assert.rejects(parseCode(code,"offer"),/colou uma resposta/);
  await assert.rejects(parseCode(code,"answer","abcdef1234567890"),/não corresponde/);
});
test("compatibilidade ao entrar em uma sessão da 0.4.2",async()=>{
  const old = btoa(JSON.stringify(desc));
  const parsed = await parseCode(old,"offer");
  assert.equal(parsed.session,null);
  const answer = {...desc,type:"answer"};
  assert.deepEqual(JSON.parse(atob(await encodeCode(answer, parsed.session))),answer);
});
