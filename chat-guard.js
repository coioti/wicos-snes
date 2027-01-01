// Local policy. Both ends filter independently, including when paired with older clients.
const ChatGuard = (() => {
  const blocked = "Links e endereços não são permitidos no chat.";
  function check(raw) {
    if(typeof raw!=="string"||raw.length>240||!raw.trim())return {error:"Digite de 1 a 240 caracteres."};
    const text=raw.trim();
    if(/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(raw))
      return {error:"Remova os caracteres de controle."};
    let key=text.normalize("NFKC");
    for(let i=0;i<2;i++){
      key=key.replace(/%([a-f\d]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)))
        .replace(/&#(x[\da-f]{1,5}|\d{1,6});/gi,(_,n)=>String.fromCodePoint(n[0].toLowerCase()==="x"?parseInt(n.slice(1),16):Number(n)));
    }
    key=key.normalize("NFKD").toLowerCase().replace(/[\p{M}\p{Cf}\u2800\u3164\u115f\u1160]/gu,"")
      .replace(/[。｡·•․﹒]/gu,".").replace(/\[\s*(?:\.|dot|ponto)\s*\]|\(\s*(?:\.|dot|ponto)\s*\)|\s+(?:dot|ponto)\s+/gu,".")
      .replace(/&(?:period|dot);/g,".").replace(/&colon;/g,":");
    const compact=key.replace(/\s/g,"");
    if(!compact)return {error:"Digite uma mensagem visível."};
    if(/(?:[a-z][a-z0-9+.-]{0,30}:\/\/|https?:|hxxps?:|ftp:|mailto:|data:[a-z0-9.+-]+\/|javascript:|file:|wicos-snes:|www\.|localhost:\d|\\\\)/i.test(compact) ||
      /(?:\d{1,3}\.){3}\d{1,3}|\[[a-f0-9:]+:[a-f0-9:]+\]/i.test(compact) ||
      /[\p{L}\p{N}]\s*\.(?:\p{L}{2,}|xn--[a-z0-9-]+)/u.test(key) ||
      /[\p{L}\p{N}]\s*\.\s+(?:com|net|br|org|io|gg|me|dev|app|xyz|info|co|online|link|site|tv|gl|ly|be|zip|exe|ru|top|ai)\b/u.test(key) ||
      /[a-z0-9]\.(?:com|org|net|gg|dev|xyz|br|io|me|ly|app|site|link|info|online|top|zip|exe)(?:$|[.:/?#])/i.test(compact))
      return {error:blocked};
    if(/<\s*[!/?a-z][^>]*>/i.test(key))return {error:"Envie somente texto, sem marcação HTML."};
    return {text,key};
  }
  function limiter(max,ms){
    const times=[];
    return now=>{
      while(times.length&&now-times[0]>=ms)times.shift();
      if(times.length>=max)return false;
      times.push(now);return true;
    };
  }
  function filter(){
    const allow=limiter(5,10000),seen=new Map();
    return (raw,now)=>{
      const result=check(raw);
      if(result.error)return result;
      const key=result.key.replace(/\s+/g," ");
      for(const [k,t] of seen)if(now-t>=5000)seen.delete(k);
      if(seen.has(key))return {error:"Aguarde 5 segundos para repetir a mensagem."};
      if(!allow(now))return {error:"Muitas mensagens. Aguarde alguns segundos."};
      seen.set(key,now);
      return result;
    };
  }
  function session(){
    return {out:filter(),incoming:filter(),muted:false,attempts:limiter(12,10000),
      request:limiter(1,10000),notify:limiter(1,10000),pings:limiter(6,3000),
      tickets:limiter(4,30000),warn:limiter(1,5000)};
  }
  function decode(raw){
    if(typeof raw!=="string"||raw.length>1800||raw[0]!=="{")return;
    let packet;try{packet=JSON.parse(raw);}catch{return;}
    if(!packet||Object.keys(packet).some(k=>k!=="type"&&k!=="value"))return;
    const {type,value}=packet;
    switch(type){
      case "chat": if(typeof value==="string"&&value.length<=240)return packet;break;
      case "bye":case "replay":case "restart":if(value===undefined)return packet;break;
      case "ping":case "pong":if(Number.isFinite(value)&&value>=0)return packet;break;
      case "ticket":
        if(typeof value?.code==="string"&&typeof value?.key==="string"&&Object.keys(value).length===2&&
          /^[1-9]\d{5}$/.test(value.code)&&/^[0-9a-f]{64}$/.test(value.key))return packet;
    }
  }
  return {check,session,limiter,decode};
})();
if(typeof module!=="undefined")module.exports=ChatGuard;
