const RoomOrigin=(()=>{
  const official="https://salas.wicos.online", legacyHost="sala.codexus.dev";
  function preferred(value){
    if(!value)return official;
    try{
      const u=new URL(value);
      if(!u.username&&!u.password&&u.pathname==="/"&&!u.search&&!u.hash&&
        ((u.hostname===legacyHost&&!u.port)||u.origin===official))return official;
    }catch{}
    return value;
  }
  return {official,preferred};
})();
if(typeof module!=="undefined")module.exports=RoomOrigin;
