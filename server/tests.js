const test=require("node:test"),assert=require("node:assert/strict");
const {createServer}=require("./server");
const {once}=require("node:events");
async function setup(t) {
 let now=0;
 const server=createServer(()=>now);
 server.listen(0,"127.0.0.1");await once(server,"listening");
 t.after(()=>server.close());
 const url="http://127.0.0.1:"+server.address().port;
 async function call(action,fields={},expected=200) {
   const res=await fetch(url+"/v1/rooms",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...fields})});
   assert.equal(res.status,expected);return res.json();
 }
 return {call,url,advance:()=>now+=300001};
}
test("sala de dois jogadores, autorização e limpeza",async t=>{
 const {call,url}=await setup(t);
 assert.equal((await (await fetch(url+"/health")).json()).protocol,1);
 const host=await call("create");const {code}=host;
 assert.match(code,/^[0-9]{6}$/);
 const guest=await call("join",{code});
 await call("join",{code},409);await call("poll",{code},403);
 assert.equal((await call("poll",host)).check,guest.check);
 const sdp="v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel";
 await call("offer",{...guest,sdp},409);
 await call("offer",{...host,sdp});
 assert.equal((await call("poll",guest)).sdp,sdp);
 await call("answer",{...guest,sdp});
 assert.equal((await call("poll",host)).sdp,sdp);
 await call("close",host);
 await call("poll",guest,404);
});
test("expiração e limites",async t=>{
 const {call,advance}=await setup(t);const host=await call("create");
 advance();await call("poll",host,404);
 for(let i=0;i<10;i++) await call("join",{code:"000000"},404);
 await call("join",{code:"000000"},429);
});
test("diretório mostra apenas vagas públicas e recusa entradas obsoletas",async t=>{
 const {call,advance}=await setup(t);
 await call("create");await call("locked",{password:"uma senha"});
 const host=await call("publish",{title:"Teste"});
 const list=await call("list");
 assert.equal(list.total,1);
 const [item]=list.rooms;
 assert.deepEqual(Object.keys(item).sort(),["code","id","title"]);
 assert.equal(item.code,host.code);
 await call("visit",{...item,id:"stale"},404);
 const guest=await call("visit",item);
 assert.equal((await call("list")).total,0);
 await call("visit",item,409);
 await call("close",guest);
 await call("publish",{title:"Teste 2"});
 advance();assert.equal((await call("list")).total,0);
});
test("senha obrigatória inclusive para clientes antigos",async t=>{
 const {call}=await setup(t);
 const password="correta-123";
 await call("locked",{password:"123"},400);
 const {code}=await call("locked",{password});
 await call("join",{code,password},401);
 await call("visit",{code},404);
 await call("unlock",{code,password:"incorreta"},401);
 const guest=await call("unlock",{code,password});
 assert.ok(guest.check);
 await call("unlock",{code,password},409);
});
test("bloqueio de tentativas e entradas inválidas",async t=>{
 const {call}=await setup(t);
 const {code}=await call("locked",{password:"sala-123"});
 for(let i=0;i<6;i++)await call("unlock",{code,password:"outra-senha"},401);
 await call("unlock",{code,password:"sala-123"},429);
 await call("list",{page:-1},400);await call("publish",{title:""},400);
});
