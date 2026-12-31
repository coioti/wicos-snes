const test=require("node:test"), assert=require("node:assert/strict");
const {origin}=require("../signal-client");
test("servidor HTTPS e exceção local",()=>{
 assert.equal(origin("https://salas.example.com/"),"https://salas.example.com");
 assert.equal(origin("http://127.0.0.1:32144"),"http://127.0.0.1:32144");
 for(const bad of ["http://salas.example.com","file:///tmp","https://user@example.com","https://example.com/path"])assert.throws(()=>origin(bad));
});
