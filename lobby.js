const oldLobby="Para usar as novas salas, atualize o servidor para 0.4.7. Convites sem senha continuam disponíveis.";
function secretField(parent){
  const input=node("input","",parent,"secret");
  input.type="password";input.autocomplete="new-password";input.maxLength=64;
  input.placeholder="Senha de 6 a 64 caracteres";
  input.setAttribute("aria-label","Senha da sala");
  return input;
}
function roomModes(box,title){
  const row=node("div","",box,"modes");
  const info=node("small","",box,"hint");
  const pass=secretField(box);
  const names=["Por convite","Pública","Privada"];
  let mode;
  function select(i){
    mode=i;pass.hidden=i!==2;pass.value="";
    info.textContent=["Fora da lista. Envie o código ou o link ao seu amigo.","Todos poderão ver o jogo “"+title()+"”. Você aprova a entrada.","Fora da lista. Use uma senha exclusiva e envie separadamente."][i];
    tabs.forEach((b,n)=>b.setAttribute("aria-pressed",String(i===n)));
  }
  const tabs=names.map((name,i)=>action(name,()=>select(i),row));
  select(0);
  box.querySelector("select")?.addEventListener("change",()=>{if(mode===1)select(1);});
  return ()=>{
    if(mode===2&&pass.value.trim().length<6){pass.focus();msg("Use pelo menos 6 caracteres.");return;}
    const choice=[{action:"create"},{action:"publish",title:title()},{action:"locked",password:pass.value}][mode];
    pass.value="";return choice;
  };
}
function unlockRoom(code,wrong){
  panel("Sala privada");
  node("p",wrong?"Senha incorreta. Confira com o anfitrião.":"Digite a senha enviada pelo anfitrião.",content);
  const pass=secretField(content);
  const enter=action("Entrar na sala",()=>{
    if(pass.value.trim().length<6)return msg("Digite ao menos 6 caracteres.");
    const password=pass.value;pass.value="";
    openRoom(false,code,null,{action:"unlock",password});
  });
  enter.className="room-primary";
  pass.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();enter.click();}};
  action("Voltar",network);
  pass.focus();
}
function publicRooms(){
  panel("Salas públicas");
  const root=node("div","",content,"lobby");
  const top=node("div","",root,"roomRow");
  const count=node("span","Buscando salas…",top);
  count.setAttribute("role","status");
  const refresh=action("Atualizar",()=>load(),top);
  const list=node("div","",root,"roomList");
  const pages=node("div","",root,"roomRow");
  const prev=action("← Anterior",()=>{page--;load();},pages);
  const number=node("span","",pages);
  const next=action("Próxima →",()=>{page++;load();},pages);
  pages.hidden=true;
  node("small","O anfitrião precisa aceitar. A conexão direta pode revelar seu IP ao outro jogador. Entre apenas em salas de confiança.",root,"hint");
  action("← Voltar",network);
  let page=0,timer;
  const live=()=>root.isConnected&&modal.open;
  async function load(){
    if(!live()||refresh.disabled)return;
    clearTimeout(timer);
    refresh.disabled=prev.disabled=next.disabled=true;
    let res;
    try{res=await api.signal(serverUrl(),{action:"list",page});}catch{}
    if(!live())return;
    refresh.disabled=false;
    const data=res?.result;
    if(res?.status!==200 || !Array.isArray(data?.rooms)||!Number.isInteger(data.total)||data.total<0||data.total>1000){
      count.textContent="Lista indisponível";pages.hidden=true;
      delete list.dataset.signature;
      list.textContent=[400,404].includes(res?.status)?oldLobby:"Confira a conexão e clique em Atualizar.";
      return;
    }
    if(page>0&&!data.rooms.length){page=0;return load();}
    const total=data.total;
    count.textContent=total===1?"1 sala aberta":total+" salas abertas";
    pages.hidden=total<=40;prev.disabled=page===0;next.disabled=(page+1)*40>=total;
    number.textContent=(page+1)+" / "+Math.ceil(total/40);
    const rooms=data.rooms.slice(0,40).filter(r=>typeof r?.title==="string"&&typeof r.code==="string"&&/^\d{6}$/.test(r.code)&&/^[a-f0-9]{24}$/.test(r.id));
    const signature=JSON.stringify(rooms);
    if(list.dataset.signature!==signature){
      list.dataset.signature=signature;
      list.replaceChildren();
      if(!rooms.length)node("p","Nenhuma sala aberta agora. Crie uma sala pública ou aguarde a próxima atualização.",list);
      for(const item of rooms){
        const row=node("div","",list,"roomRow roomCard");
        const detail=node("div","",row);
        node("b",item.title.slice(0,72),detail);
        node("small","1 de 2 jogadores · Aguardando dupla",detail,"hint");
        action("Entrar",()=>openRoom(false,item.code,null,{action:"visit",id:item.id}),row).className="room-primary";
      }
    }
    timer=setTimeout(load,8000);
  }
  load();
}
