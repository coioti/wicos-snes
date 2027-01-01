const test=require("node:test"),assert=require("node:assert/strict");
const guard=require("../chat-guard");
test("texto em português, placar, versões e emojis",()=>{
 for(const s of ["Oi! Vamos jogar?","1 x 0. Bora mais uma?","Versão 0.4.9","Já são 12:35","GG 👩‍🚀","Meu controle é o 2","Aí sim! <3"])
  assert.equal(guard.check(s).text,s);
});
test("filtros independentes na saída e na entrada",()=>{
 const d=guard.session();
 for(const s of ["https://example.org/a","WWW.EXAMPLE.TEST","example.org","exemplo.com.br","nome@example.org","192.0.2.1:8000","wicos-snes://sala/123456","ftp://example","mailto:exemplo","exemplo[.]com","exemplo ponto com","exemplo . com","ｅｘａｍｐｌｅ．ｃｏｍ","exemplo%2ecom","exemplo&#46;com","exemplo。com","exemplo.\u200bcom","site dot gg","<b>oi</b>","abc\u202etxt","\u200b","x".repeat(241),null,{}]){
  assert.ok(d.out(s,0).error,String(s));assert.ok(d.incoming(s,0).error,String(s));
 }
});
test("limite em janela móvel e controle de duplicatas",()=>{
 const d=guard.session();
 assert.equal(d.incoming("oi",0).text,"oi");
 assert.ok(d.incoming(" OI ",4000).error);
 assert.equal(d.incoming("oi",5000).text,"oi");
 for(let i=1;i<=3;i++)assert.ok(d.incoming("opa "+i,5500).text);
 assert.ok(d.incoming("outra",9800).error);
 assert.equal(d.incoming("outra",10001).text,"outra");
 assert.ok(d.out("oi",10002).text);
 assert.ok(d.request(0));assert.ok(!d.request(9999));assert.ok(d.request(10000));
});
test("pacotes com formato inesperado são descartados",()=>{
 for(const s of [null,42,"bad","[]","{}",'{"type":"chat","value":[]}','{"type":"replay","value":"abc"}','{"type":"ping","value":-1}','{"type":"ticket","value":{"code":123456}}','{"type":"unknown"}','{"type":"bye","extra":true}',"a".repeat(1801)])assert.equal(guard.decode(s),undefined);
 for(const packet of [{type:"bye"},{type:"chat",value:"oi"},{type:"ping",value:345},{type:"ticket",value:{code:"123456",key:"a".repeat(64)}}])
  assert.deepEqual(guard.decode(JSON.stringify(packet)),packet);
});
test("limite de pacotes não interfere no controle a 60 Hz",()=>{
 const accept=guard.limiter(600,3000);
 for(let i=0;i<5000;i++)assert.ok(accept(i*16));
 for(let i=0;i<600;i++)assert.ok(accept(90000));
 assert.ok(!accept(90000));assert.ok(accept(93000));
});
