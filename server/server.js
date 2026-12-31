"use strict";
// Standalone, single process. Only a local reverse proxy may set X-Real-IP.
const http = require("node:http");
const {isIP} = require("node:net");
const {randomInt,randomBytes} = require("node:crypto");
const token = () => randomBytes(32).toString("hex");
const lifetime = 300000;
function createServer(now=Date.now) {
  const rooms = new Map(), limits = new Map();
  function cleanup(time) {
    for (const [k,v] of rooms) if (time >= v.until) rooms.delete(k);
    for (const [k,v] of limits) if (time >= v.until) limits.delete(k);
  }
  function allowed(ip, action, time) {
    let row = limits.get(ip);
    if (!row || row.until <= time) {
      if (limits.size >= 20000) return false;
      row = {until:time+60000, total:0, create:0, join:0};
      limits.set(ip,row);
    }
    if (++row.total > 240) return false;
    if (action === "join" || action === "create") return ++row[action] <= 10;
    return true;
  }
  function processCall(ip, body, send) {
    if (!body || typeof body !== "object") return send(400);
    const {action,code,key,sdp} = body, time = now();
    if (!allowed(ip,action,time)) return send(429);
    if (action === "create") {
      if (rooms.size >= 1000) return send(503);
      let id;
      do id = String(randomInt(100000,1000000)); while (rooms.has(id));
      const room = {host:token(),until:time+lifetime,stage:"waiting"};
      rooms.set(id, room);
      return send(200,{code:id,key:room.host});
    }
    const r = rooms.get(code);
    if (!r || time >= r.until) return send(404);
    if (action === "join") {
      if (r.stage !== "waiting") return send(409);
      r.guest = token();
      r.stage = "pending";
      r.check = String(randomInt(1000,10000));
      return send(200,{code,key:r.guest,check:r.check});
    }
    if (!key || (key !== r.host && key !== r.guest)) return send(403);
    const host = key === r.host;
    if (action === "close") { rooms.delete(code); return send(200,{}); }
    if (action === "poll") {
      const result = {stage:r.stage,check:r.check};
      if (host && r.stage === "answered") result.sdp = r.answer;
      if (!host && r.stage === "offered") result.sdp = r.offer;
      return send(200,result);
    }
    if (typeof sdp !== "string" || sdp.length > 64000 ||
        !sdp.startsWith("v=0") || !sdp.includes("m=application")) return send(400);
    if (host && action === "offer" && r.stage === "pending") {
      r.stage = "offered"; r.offer = sdp;
    } else if (!host && action === "answer" && r.stage === "offered") {
      r.stage = "answered"; r.answer = sdp; delete r.offer;
    } else return send(409);
    return send(200,{});
  }
  const server = http.createServer({requestTimeout:15000,headersTimeout:10000}, async (req,res)=>{
    const send = (status,body={})=>{
      res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && req.url === "/health") return send(200,{ok:true,service:"wicos-salas",protocol:1});
    if (req.method !== "POST" || req.url !== "/v1/rooms") return send(404);
    if (req.headers.origin || req.headers["content-type"] !== "application/json") return send(415);
    const ip = isIP(req.headers["x-real-ip"]||"") ? req.headers["x-real-ip"] : req.socket.remoteAddress;
    try {
      let n=0; const parts=[];
      for await (const chunk of req) {
        if ((n+=chunk.length)>96000) return send(413);
        parts.push(chunk);
      }
      processCall(ip,JSON.parse(Buffer.concat(parts).toString()),send);
    } catch { if (!res.headersSent) send(400); }
  });
  const timer = setInterval(()=>cleanup(now()),10000);
  timer.unref();
  server.on("close",()=>clearInterval(timer));
  return server;
}
if (require.main === module) {
  const port = Number(process.env.PORT || 32144);
  createServer().listen(port,"127.0.0.1",()=>console.log("WICOS Salas em 127.0.0.1:"+port));
}
module.exports = {createServer};
