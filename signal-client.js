"use strict";
// The renderer cannot set arbitrary request paths, headers or redirect targets.
function origin(value) {
  const u = new URL(value);
  if (u.username || u.password || u.search || u.hash || u.pathname !== "/" ||
      (u.protocol !== "https:" && !(u.protocol === "http:" && u.hostname === "127.0.0.1")))
    throw Error("url");
  return u.origin;
}
async function signal(base, data) {
  let url;
  try { url = origin(base); } catch { return {status:400}; }
  if (!["health","list","publish","visit","locked","unlock","create","join","poll","offer","answer","close"].includes(data?.action))
    return {status:400};
  const health = data.action === "health";
  const options = {redirect:"error",signal:AbortSignal.timeout(9000)};
  if (!health) Object.assign(options,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  try {
    const res = await fetch(url+(health?"/health":"/v1/rooms"),options);
    if (!res.ok) { await res.body?.cancel(); return {status:res.status}; }
    const chunks=[]; let size=0;
    for await (const chunk of res.body) {
      if ((size+=chunk.length)>96000) return {status:502};
      chunks.push(chunk);
    }
    const result=JSON.parse(Buffer.concat(chunks).toString());
    if (!result || typeof result!=="object" || (health && (result.service!=="wicos-salas" || result.protocol!==1 || !result.ok)))
      return {status:502};
    return {status:200,result};
  } catch { return {status:0}; }
}
module.exports = {origin,signal};
