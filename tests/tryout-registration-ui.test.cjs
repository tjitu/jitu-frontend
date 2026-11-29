const {test}=require('node:test'),assert=require('node:assert/strict');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {createCompiler}=require('./helpers/compile-module.cjs');
const compile=createCompiler({
 '@/components/ui/button':{Button:({variant,size,...props})=>React.createElement('button',props)},
 'next/navigation':{useRouter:()=>({push(){},refresh(){}})},
 '@/components/UniversityLogo':{UniversityLogo:()=>null},
});
const {TryoutActionBar}=compile('modules/TryoutDetailModule/components/TryoutActionBar.tsx');
const {TryoutResultSummary}=compile('modules/TryoutDetailModule/components/TryoutResultSummary.tsx');
const {tryoutRegistrationLabel,tryoutCoinShopUrl}=compile('lib/tryout-registration.ts');
const base={id:'to-one',title:'Tryout Satu',startDate:'2999-01-01T00:00:00Z',endDate:'2999-01-02T00:00:00Z',isRegistered:false,registrationOpen:false};
const render=data=>renderToStaticMarkup(React.createElement(TryoutActionBar,{tryoutData:{...base,...data},isStartingAttempt:false,isRegistering:false,onStart(){},onRegister(){}}));
test('unopened cards say Lihat Tryout even for a pending/rejected verification',()=>{
 for(const verificationStatus of [null,'PENDING_VERIFICATION','REJECTED'])assert.equal(tryoutRegistrationLabel({...base,verificationStatus}),'Lihat Tryout');
 assert.equal(tryoutRegistrationLabel({...base,registrationOpen:true}),'Daftar tryout');
});
test('closed registration detail shows the period notice and disables registration',()=>{
 const html=render({});assert.ok(html.includes('Periode Pendaftaran belum Dimulai'));assert.match(html,/<button[^>]+disabled/);
 const open=render({registrationOpen:true});assert.ok(open.includes('Daftar tryout'));assert.ok(!/<button[^>]+disabled/.test(open));
 const ended=render({endDate:'2020-01-01T00:00:00Z'});assert.ok(ended.includes('Periode Pendaftaran Berakhir'));
});
test('registered participants retain the exam action when new registration closes',()=>{
 const html=render({isRegistered:true,questionsReleased:true});assert.ok(html.includes('Mulai Kerjakan'));assert.ok(!/<button[^>]+disabled/.test(html));
});
test('released paid results offer spending coins and a shop return path',()=>{
 const html=renderToStaticMarkup(React.createElement(TryoutResultSummary,{tryoutData:{...base,resultsAvailable:true},isUnlocked:false,cost:1,userBalance:0,onUnlockClick(){}}));
 assert.ok(html.includes('1 coin'));assert.ok(html.includes('Benar, Salah, dan Kosong'));assert.ok(html.includes('/shop?tryout=to-one'));
 assert.equal(tryoutCoinShopUrl('id/with?chars'),'/shop?tryout=id%2Fwith%3Fchars');
});
