const test=require('node:test'),assert=require('node:assert/strict');
const {parseInvite}=require('../invite');
test('convites aceitam apenas a sala e seis dígitos',()=>{
 assert.equal(parseInvite('wicos-snes://sala/123456'),'123456');
 for(const s of ['123456','https://sala/123456','wicos-snes://sala/123456?server=x','wicos-snes://sala/1234567','wicos-snes://sala/12345','wicos-snes://sala/123456 --inspect']) assert.equal(parseInvite(s),'');
});
