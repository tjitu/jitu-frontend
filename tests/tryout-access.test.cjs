const {before,after,test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const {NextRequest}=require('next/server');
const {createCompiler}=require('./helpers/compile-module.cjs');
const {createGrowthDatabase,fixture}=require(path.resolve('../jitu-backend/test/growth-fixture.cjs'));
let db,pool,actor;
const preview={canPreviewTryout:async()=>false};
const compile=createCompiler({'@/lib/server-auth':{getAuthenticatedAppUser:async()=>actor},'@/lib/db':{getDbPool:()=>pool},
 './_lib/can-preview-tryout':preview,'../_lib/can-preview-tryout':preview,'@/app/api/proxy/tryout/[id]/_lib/can-preview-tryout':preview});
const detail=compile('app/api/proxy/tryout/[id]/route.ts').GET;
const unlock=compile('app/api/proxy/tryout/[id]/unlock/route.ts').POST;
const ranking=compile('app/api/proxy/tryout/[id]/leaderboard/route.ts').GET;
const results=compile('app/api/proxy/tryout/[id]/results-state/route.ts').GET;
before(async()=>{
 db=await createGrowthDatabase();pool=db.pool;
 await pool.query(`ALTER TABLE "TryOut" ADD COLUMN description text,ADD COLUMN code integer DEFAULT 1,ADD COLUMN batch text DEFAULT 'SNBT';
  ALTER TABLE "TryOutAttempt" ADD COLUMN subtest_started_at timestamp;
  ALTER TABLE "user" ADD COLUMN target text;
  CREATE TABLE "Subtest"(id text PRIMARY KEY,try_out_id text,name text,"order" integer,duration_minutes integer,target_question_count integer DEFAULT 20);
  CREATE TABLE "Question"(id text PRIMARY KEY,subtest_id text,status text DEFAULT 'READY');
  CREATE TABLE "UserAnswer"(id text PRIMARY KEY,question_id text,tryout_attempt_id text,"isCorrect" boolean);`);
});
after(async()=>{await db?.cleanup();});
async function finished(price=1,managed=false){
 const f=await fixture(pool,{}, {managed});actor={id:f.user};f.attempt=randomUUID();
 await pool.query('UPDATE "TryOut" SET "solutionPrice"=$2 WHERE id=$1',[f.tryout,price]);
 await pool.query(`INSERT INTO "TryOutAttempt"(id,"userId",try_out_id,status,total_score,finished_at,started_at)
  VALUES($1,$2,$3,'FINISHED',650,NOW() AT TIME ZONE 'UTC',NOW() AT TIME ZONE 'UTC'-interval '30 minutes')`,[f.attempt,f.user,f.tryout]);
 await pool.query(`SELECT lifecycle_record_registration($1,$2,'FREE',0)`,[f.tryout,f.user]);
 const sub=randomUUID();await pool.query('INSERT INTO "Subtest" VALUES($1,$2,$3,1,30,3)',[sub,f.tryout,'PU']);
 for(let i=0;i<3;i++){
  const q=randomUUID();await pool.query('INSERT INTO "Question" VALUES($1,$2,$3)',[q,sub,'READY']);
  if(i<2)await pool.query('INSERT INTO "UserAnswer" VALUES($1,$2,$3,$4)',[randomUUID(),q,f.attempt,i===0]);
 }
 return f;
}
async function ended(f){await pool.query(`UPDATE "TryOut" SET "scheduledEnd"=NOW() AT TIME ZONE 'UTC'-interval '1 second' WHERE id=$1`,[f.tryout]);
 await pool.query(`UPDATE "TryOutAttempt" SET finished_at=NOW() AT TIME ZONE 'UTC'-interval '2 seconds' WHERE id=$1`,[f.attempt]);}
async function get(handler,f){const r=await handler(new NextRequest(`http://localhost:5173/tryout/${f.tryout}`),{params:Promise.resolve({id:f.tryout})});return [r.status,await r.json()];}
async function spend(f,price=1){const r=await unlock(new NextRequest(`http://localhost:5173/tryout/${f.tryout}/unlock`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({expectedSolutionPrice:price})}),{params:Promise.resolve({id:f.tryout})});return [r.status,await r.json()];}
function counts(data){assert.equal(data.correctCount,1);assert.equal(data.wrongCount,1);assert.equal(data.emptyCount,1);assert.equal(data.categories[0].emptyCount,1);}

test('finished attempts show BSK during the exam and after end without leaking score/ranking',async()=>{
 const f=await finished();let [status,data]=await get(detail,f);assert.equal(status,200);counts(data);assert.equal(data.latestScore,null);assert.equal(data.resultsAvailable,false);
 await ended(f);[status,data]=await get(detail,f);assert.equal(status,200);counts(data);assert.equal(data.latestScore,null);
 assert.equal((await get(ranking,f))[0],403);const [,state]=await get(results,f);assert.equal(state.me,null);assert.equal(state.discussionAccess,false);
});

test('a free registrant can top up then spend once after registration closes, preserving the original method',async()=>{
 const f=await finished();await ended(f);
 await pool.query('UPDATE "user" SET "tokenBalance"=0 WHERE id=$1',[f.user]);assert.equal((await spend(f))[0],400);
 await pool.query('UPDATE "user" SET "tokenBalance"=2 WHERE id=$1',[f.user]);
 const responses=await Promise.all(Array.from({length:6},()=>spend(f)));assert.ok(responses.every(([status])=>status===200));
 assert.equal((await pool.query('SELECT "tokenBalance" FROM "user" WHERE id=$1',[f.user])).rows[0].tokenBalance,1);
 assert.equal((await pool.query('SELECT count(*)::int n FROM "TokenTransaction" WHERE "userId"=$1',[f.user])).rows[0].n,1);
 assert.equal((await pool.query('SELECT count(*)::int n FROM "TryoutRegistrationEvent" WHERE "userId"=$1 AND type=$2',[f.user,'DISCUSSION_UNLOCKED'])).rows[0].n,1);
 assert.equal((await pool.query('SELECT method FROM "TryoutRegistration" WHERE "userId"=$1',[f.user])).rows[0].method,'FREE');
 const [,data]=await get(detail,f);counts(data);assert.equal(data.latestScore,650);assert.equal((await get(ranking,f))[0],200);
});

test('zero-price results unlock for both free and premium registrations after end',async()=>{
 for(const premium of [false,true]){
  const f=await finished(0,true);await ended(f);await pool.query('UPDATE "user" SET "isPremium"=$2 WHERE id=$1',[f.user,premium]);
  const [status,data]=await get(detail,f);assert.equal(status,200);counts(data);assert.equal(data.isFree,true);assert.equal(data.latestScore,650);
  assert.equal((await get(ranking,f))[0],200);assert.equal((await get(results,f))[1].discussionAccess,true);
 }
});

test('upgrade rejects stale prices and unregistered users without a debit',async()=>{
 const f=await finished();assert.equal((await spend(f,2))[0],409);
 await pool.query('DELETE FROM "TryOutAttempt" WHERE id=$1',[f.attempt]);assert.equal((await spend(f))[0],403);
 assert.equal((await pool.query('SELECT "tokenBalance" FROM "user" WHERE id=$1',[f.user])).rows[0].tokenBalance,10);
});


test('leaderboard returns the configured highlight count independently of disabled prizes',async()=>{
 const f=await finished(0,true);await ended(f);
 let [status,data]=await get(ranking,f);assert.equal(status,200);assert.equal(data.highlightCount,10);assert.equal(data.prize.enabled,false);
 const state=(await pool.query('SELECT lifecycle_state($1) s',[f.tryout])).rows[0].s;
 await pool.query('SELECT lifecycle_update($1,$2,$3::jsonb)',[f.tryout,'team-admin',JSON.stringify({version:state.version,leaderboardHighlightCount:5})]);
 [status,data]=await get(ranking,f);assert.equal(status,200);assert.equal(data.highlightCount,5);assert.equal(data.prize.enabled,false);
});
