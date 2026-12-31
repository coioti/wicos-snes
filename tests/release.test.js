const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {importGames}=require('../importer')
test('ignora duplicata com cabeçalho e mantém arquivos originais',async t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wicos-'))
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
 const src=path.join(tmp,'input'),out=path.join(tmp,'output')
 fs.mkdirSync(src); fs.mkdirSync(out)
 fs.writeFileSync(path.join(src,'a.sfc'),Buffer.alloc(32768))
 fs.writeFileSync(path.join(src,'b.smc'),Buffer.alloc(33280))
 fs.writeFileSync(path.join(src,'quebrado.zip'),'inválido')
 const result=await importGames([src],out)
 assert.equal(result.files.length,1)
 assert.equal(result.stats.duplicates,1)
 assert.equal(result.stats.errors,1)
 assert.equal(fs.readdirSync(src).length,3)
})
test('versões da distribuição são consistentes',()=>{
 const version=require('../package.json').version
 for(const f of ['tools/launcher.rc','tools/installer.nsi','docs/signpath.xml','.github/workflows/windows.yml'])
 assert.ok(fs.readFileSync(f,'utf8').includes(version+'.0'),f)
})
test('nenhum acesso automático sem consentimento no processo principal',async()=>{
 const events={},handlers={},mock={on:(name,fn)=>events[name]=fn,handle:(name,fn)=>handlers[name]=fn}
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'wicos-test-'))
 try {
 const electron={app:{on(){},getPath:()=>tmp,setPath(){},setName(){},setAppUserModelId(){},requestSingleInstanceLock:()=>true,whenReady:()=>Promise.resolve()},ipcMain:mock,
 BrowserWindow:class{webContents={setWindowOpenHandler(){},on(){},once(){},session:{setPermissionRequestHandler(){}}};loadFile(){}}}
 const src=fs.readFileSync('main.js','utf8')
 require('vm').runInNewContext(src,{__dirname:tmp,process:{argv:[],env:{},platform:'win32'},require:k=>k==='electron'?electron:k==="./invite"?require("../invite"):k==="./updater"?require("../updater"):require(k)})
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(await handlers.artwork({},'teste'),null)
 assert.equal(await handlers.synopsis({},'teste'),null)
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
})
