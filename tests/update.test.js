const test = require("node:test");
const assert = require("node:assert/strict");
const {candidate, newer, latest, download, verify} = require("../updater");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const name = "WICOS-SNES-Setup-5.0.0.exe";
const asset = { name, size:3, state:"uploaded",
  browser_download_url:"https://github.com/coioti/wicos-snes/releases/download/v5.0.0/"+name,
  digest:"sha256:"+require("node:crypto").createHash("sha256").update("abc").digest("hex") };
const release = {tag_name:"v5.0.0",draft:false,prerelease:false,assets:[asset]};
test("stable, newer and official only",async()=>{
  assert.equal(newer("0.4.10","0.4.9"),true);
  assert.equal(newer("0.4.1","0.4.2"),false);
  assert.equal(candidate({...release,tag_name:"v"+require("../package.json").version}),null);
  assert.equal(candidate({...release,prerelease:true}),null);
  assert.equal(candidate({...release,draft:true}),null);
  assert.throws(()=>candidate({...release,assets:[{...asset,digest:null}]}));
  assert.throws(()=>candidate({...release,assets:[{...asset,browser_download_url:"https://example.org/a.exe"}]}));
  assert.equal(await latest(async()=>new Response("",{status:404})),null);
  await assert.rejects(latest(async()=>new Response("",{status:403})));
});
test("download, cancellation, redirect and integrity",async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"wicos-test-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const item = candidate(release);
  const run=(response,signal=new AbortController().signal)=>download(item,fs.mkdtempSync(path.join(dir,"sample-")),signal,()=>{},async()=>response);
  await assert.rejects(run(Response.redirect("https://example.org/a.exe")),/redirect/);
  await assert.rejects(run(new Response("abd")),/hash/);
  await assert.rejects(run(new Response("ab")),/size/);
  await assert.rejects(run(new Response("abcd")),/size/);
  await assert.rejects(run(new Response("abc"),AbortSignal.abort()));
  const file = await run(new Response("abc"));
  assert.equal(fs.readFileSync(file,"utf8"),"abc");
  fs.writeFileSync(file,"xyz");
  await assert.rejects(verify(file,item.hash),/hash/);
});
function make(version, prerelease, body="") {
  const name="WICOS-SNES-Setup-"+version+".exe";
  return {...release,tag_name:"v"+version,prerelease,body,assets:[{
    ...asset,name,browser_download_url:"https://github.com/coioti/wicos-snes/releases/download/v"+version+"/"+name
  }]};
}
test("Estável ignora pré-lançamentos mesmo quando a resposta da API é inesperada",async()=>{
 const item=await latest(async url=>{
  assert.ok(url.endsWith("/releases/latest"));
  return Response.json(make("1.0.0",true));
 });
 assert.equal(item,null);
});
test("Beta inclui estáveis, ordena versões e exclui rascunhos e tags incompatíveis",async()=>{
 const entries=[make("1.0.9",false),make("1.0.10",true,"### Notas\n**Tela**"),{...make("2.0.0",false),draft:true},{...release,tag_name:"nightly"}];
 const item=await latest(async url=>{
  assert.match(url,/releases\?per_page=100&page=1$/);
  return Response.json(entries);
 },"beta");
 assert.deepEqual([item.version,item.notes,item.beta],["1.0.10","Notas\nTela",true]);
 entries.push(make("1.1.0",false));
 assert.equal((await latest(async()=>Response.json(entries),"beta")).beta,false);
});
test("Beta não troca pela mesma versão nem rebaixa a instalação",async()=>{
 assert.equal(await latest(async()=>Response.json([make("0.4.4",false),make(require("../package.json").version,true)]),"beta"),null);
});
test("Beta recusa hash ausente e limita o tamanho das notas",async()=>{
 const bad=make("2.0.0",true);
 bad.assets[0].digest=null;
 await assert.rejects(latest(async()=>Response.json([bad]),"beta"),/asset/);
 assert.ok(candidate(make("2.0.0",true,"x".repeat(9000)),"beta").notes.length<=4001);
});
