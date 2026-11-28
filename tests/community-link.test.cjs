const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCompiler}=require('./helpers/compile-module.cjs');
let url='https://chat.whatsapp.com/FirstCommunity',unavailable=false;
const compile=createCompiler({'@/lib/db':{getDbPool:()=>({query:async()=>{
 if(unavailable)throw Error('Private database connection details');
 return{rows:[{url}]};
}})}});
const {GET}=compile('app/komunitas/route.ts');
test('community CTA resolves the current global destination without caching an older invitation',async()=>{
 let response=await GET();assert.equal(response.status,307);assert.equal(response.headers.get('location'),url);
 assert.equal(response.headers.get('cache-control'),'no-store');
 url='https://chat.whatsapp.com/UpdatedCommunity';response=await GET();assert.equal(response.headers.get('location'),url);
});
test('missing, malformed or non-HTTPS destinations never become redirects',async()=>{
 for(const value of [null,'invalid','javascript:alert(1)','http://example.com/group','https://user:password@example.com/group']){
  url=value;const response=await GET();assert.equal(response.status,503);assert.equal(response.headers.get('location'),null);
 }
});
test('unavailable configuration returns a readable retry message without database details',async()=>{
 unavailable=true;const response=await GET();assert.equal(response.status,503);assert.equal(response.headers.get('cache-control'),'no-store');
 const body=await response.text();assert.ok(body.includes('Silakan coba lagi'));assert.ok(!body.includes('Private database'));
});
