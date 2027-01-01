const {test}=require("node:test"),assert=require("node:assert/strict");
const {resolve,previous,official}=require("../room-origin");
const ok=async(url,data)=>{
  assert.equal(url,official);
  return data.action==="health"?{status:200}:{status:200,result:{rooms:[],total:0}};
};
test("migra instalações novas e o endereço oficial anterior",async()=>{
 for(const value of [undefined,previous,previous+"/",official])
  assert.equal(await resolve(value,false,ok),official);
});
test("DNS offline, lista antiga e respostas inválidas conservam o endereço anterior",async()=>{
 for(const fail of [async()=>{throw Error()},async()=>({status:0}),async()=>({status:200,result:{}}),async(u,d)=>({status:d.action==="list"?404:200})])
   assert.equal(await resolve(previous,false,fail),previous);
});
test("mantém servidor personalizado sem consulta a terceiros e não regride após migrar",async()=>{
 let called=0;const spy=()=>called++;
 for(const url of ["https://salas.exemplo.org",previous+".example.org","http://127.0.0.1:32144"])
  assert.equal(await resolve(url,false,spy),url);
 assert.equal(await resolve(official,true,spy),official);
 assert.equal(called,0);
});
