const {test}=require('node:test'),assert=require('node:assert/strict');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {createCompiler}=require('./helpers/compile-module.cjs');
const el=tag=>({children,...props})=>React.createElement(tag,props,children);
const compile=createCompiler({
 '@/components/ui/table':{Table:el('table'),TableBody:el('tbody'),TableCell:el('td'),TableHead:el('th'),TableHeader:el('thead'),TableRow:el('tr')},
 '@/components/ui/input':{Input:el('input')},'@/components/UniversityLogo':{UniversityLogo:()=>null},
});
const {LeaderboardTable}=compile('modules/TryoutLeaderboardModule/components/LeaderboardTable.tsx');
const items=Array.from({length:12},(_,i)=>({userId:`user-${i+1}`,name:`Student ${i+1}`,rank:i+1,score:900-i,isCurrentUser:i===10}));
const render=(highlightCount,entries=items,extra={})=>renderToStaticMarkup(React.createElement(LeaderboardTable,{items:entries,activeTab:'nasional',onTabChange(){},p1:null,searchQuery:'',onSearchChange(){},highlightCount,...extra}));
const rows=html=>[...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m=>m[0]).filter(s=>s.includes('Student'));

test('five/ten rank highlights work without prize metadata and stop at the configured boundary',()=>{
 for(const n of [5,10]){
  const result=rows(render(n));assert.equal(result.filter(s=>s.includes(`Top ${n}`)).length,n);
  assert.ok(result[n-1].includes(`Top ${n}`));assert.ok(!result[n].includes(`Top ${n}`));
 }
});
test('zero disables configurable highlights while the current-user marker remains visible',()=>{
 const html=render(0);assert.ok(!html.includes('Top 0'));assert.ok(!html.includes('bg-amber-50'));assert.ok(html.includes('Kamu'));
});
test('search preserves the national rank and never promotes a result into the highlighted group',()=>{
 const outside=render(10,[items[10]],{searchQuery:'Student 11'});assert.ok(outside.includes('#11'));assert.ok(!outside.includes('Top 10'));
 const inside=render(5,[items[3]],{searchQuery:'Student 4'});assert.ok(inside.includes('#04'));assert.ok(inside.includes('Top 5'));
});
test('the campus filter still highlights national top ranks, not the number of filtered rows',()=>{
 const outside=render(5,[items[10]],{activeTab:'pilihan1'});assert.ok(!outside.includes('Top 5'));
 const inside=render(5,[items[3]],{activeTab:'pilihan1'});assert.ok(inside.includes('Top 5'));
});
