const {test}=require('node:test');
const assert=require('node:assert/strict');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const {createCompiler}=require('./helpers/compile-module.cjs');
const element=tag=>({children,...props})=>React.createElement(tag,props,children);
const compile=createCompiler({
 '@/components/ui/dialog':{Dialog:({children,open})=>open?children:null,DialogContent:element('section'),DialogHeader:element('header'),DialogTitle:element('h2'),DialogDescription:element('p')},
 '@/components/ui/button':{Button:({variant,...props})=>React.createElement('button',props)},
 '@/lib/api':{BACKEND_URL:'/api/proxy'},
});
const {PrizeClaimSection}=compile('components/prize/prize-claim-section.tsx');
const prize=compile('lib/api/prize.ts');

const base={eligible:true,winnerCount:10,rank:3,amount:1500000,claimOpen:true,version:1,prizeType:'Saldo E-Wallet'};
const render=(value)=>renderToStaticMarkup(React.createElement(PrizeClaimSection,{tryoutId:'t1',prize:value,onChanged(){}}));

test('non-winners and tryouts without prizes render nothing',()=>{
 assert.equal(render({eligible:false,winnerCount:10}),'');
 assert.equal(render(null),'');
});

test('unclaimed winner sees the configured winner count, rank, amount and the claim CTA',()=>{
 const html=render({...base,status:'UNCLAIMED'});
 for(const text of ['Selamat, Kamu Masuk 10 Besar!','Klaim hadiah saldo e-wallet kamu sekarang.','#3','Rp 1.500.000','Belum Diklaim','Klaim Hadiah'])assert.ok(html.includes(text),text);
 assert.ok(!/<button[^>]+disabled/.test(html));
});

test('claiming can be switched off without hiding the prize',()=>{
 const html=render({...base,status:'UNCLAIMED',claimOpen:false});
 assert.match(html,/<button[^>]+disabled[^>]*>Klaim Hadiah/);assert.ok(html.includes('Klaim hadiah belum dibuka.'));
});

test('pending transfer shows the 15 business day promise and the deadline, with no claim button',()=>{
 const html=render({...base,status:'PENDING_TRANSFER',provider:'DANA',accountNumber:'08******7890',transferDeadline:'2026-12-25T16:59:59.999Z'});
 for(const text of ['Menunggu Transfer','Hadiahmu akan ditransfer maksimal 15 hari kerja.','Batas transfer: 25 Desember 2026','08******7890'])assert.ok(html.includes(text),text);
 assert.ok(!html.includes('Klaim Hadiah</button>'));
});

test('transferred shows the paid amount, provider and date; failed explains and only allows correction when requested',()=>{
 const paid=render({...base,status:'TRANSFERRED',provider:'OVO',accountNumber:'08******7890',transferredAmount:1500000,transferredAt:'2026-12-20T03:00:00Z'});
 for(const text of ['Hadiah Telah Ditransfer','Hadiah telah ditransfer.','Rp 1.500.000','20 Desember 2026'])assert.ok(paid.includes(text),text);
 const failed=render({...base,status:'TRANSFER_FAILED',provider:'GOPAY',accountNumber:'08******7890',correctionRequested:false,failureReason:'Nomor tidak aktif'});
 assert.ok(failed.includes('Transfer Bermasalah'));assert.ok(failed.includes('Terdapat kendala dalam transfer hadiahmu.'));assert.ok(!failed.includes('Perbarui Data E-Wallet'));
 const fixable=render({...base,status:'TRANSFER_FAILED',provider:'GOPAY',accountNumber:'08******7890',correctionRequested:true});
 assert.ok(fixable.includes('Perbarui Data E-Wallet'));
});

test('e-wallet number and holder validation mirrors the server rules',()=>{
 assert.equal(prize.normalizeEwalletNumber('+62 812-3456-7890'),'081234567890');
 assert.equal(prize.normalizeEwalletNumber('6281234567890'),'081234567890');
 for(const good of ['081234567890','+6281234567890','0812 3456 789'])assert.ok(prize.validEwalletNumber(good),good);
 for(const bad of ['','12345','0812abc','07123456789','08123'])assert.ok(!prize.validEwalletNumber(bad),bad);
 assert.ok(prize.validHolderName("Siti Nur-Haliza"));assert.ok(prize.validHolderName("D'Angelo  Putra"));
 for(const bad of ['','1','<script>','A'])assert.ok(!prize.validHolderName(bad),bad);
 assert.equal(prize.formatRupiah(2500000),'Rp 2.500.000');
 assert.deepEqual(Object.values(prize.STATUS_LABEL),['Belum Diklaim','Menunggu Transfer','Hadiah Telah Ditransfer','Transfer Bermasalah']);
});
