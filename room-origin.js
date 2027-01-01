const RoomOrigin=(()=>{
  const official="https://salas.wicos.online", previous="https://sala.codexus.dev";
  function preferred(value){
    if(!value)return official;
    try{
      const u=new URL(value);
      if(!u.username&&!u.password&&u.pathname==="/"&&!u.search&&!u.hash&&
        (u.origin===previous||u.origin===official))return official;
    }catch{}
    return value;
  }
  async function resolve(saved,migrated,signal){
    const selected=preferred(saved);
    if(selected!==official||migrated)return selected;
    try{
      const health=await signal(official,{action:"health"});
      if(health.status===200){
        const list=await signal(official,{action:"list",page:0});
        if(list.status===200&&Array.isArray(list.result?.rooms)&&Number.isInteger(list.result.total))return official;
      }
    }catch{}
    return previous;
  }
  return {official,previous,preferred,resolve};
})();
if(typeof module!=="undefined")module.exports=RoomOrigin;
