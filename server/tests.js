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
