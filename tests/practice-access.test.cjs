const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { NextRequest } = require('next/server');

let user = { id: 'free-student' };
const queries = [];
const pool = { query: async (sql, values) => {
  queries.push({ sql, values });
  if (sql.includes('SELECT "isSandbox"')) return { rows: [{ isSandbox: false }] };
  if (sql.includes('AS "dailyCount"')) return { rows: [{ dailyCount: 25, totalAnswered: 40 }] };
  if (sql.includes('FROM public."Question" q') && sql.includes('q."correct_answer_short_answer"')) {
    return { rows: [{ id: 'question', type: 'SHORT_ANSWER', status: 'READY', correctAnswerShort: '42' }] };
  }
  if (sql.includes('FROM public."QuestionItem"')) return { rows: [] };
  if (sql.includes('FROM public."PracticeAttempt" pat')) return { rows: [] };
  if (sql.includes('SELECT "currentStreak"')) return { rows: [] };
  if (sql.includes('FROM "TokenPackage"')) return { rows: [{ id: 'pass', name: 'PTN Premium Pass', price: 55000 }] };
  return { rows: [] };
} };
const cache = new Map();
function compile(relative) {
  const filename = path.resolve(relative);
  if (cache.has(filename)) return cache.get(filename).exports;
  const mod = new Module(filename, module);
  cache.set(filename, mod);
  mod.paths = Module._nodeModulePaths(process.cwd());
  const original = mod.require.bind(mod);
  mod.require = name => {
    if (name === '@/lib/server-auth') return { getAuthenticatedAppUser: async () => user };
    if (name === '@/lib/db' || /(^|\/)db$/.test(name)) return { getDbPool: () => pool };
    if (name.startsWith('@/')) return compile(name.slice(2) + '.ts');
    if (name.startsWith('.')) return compile(path.resolve(path.dirname(filename), name) + '.ts');
    return original(name);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  } }).outputText, filename);
  return mod.exports;
}
const store = compile('lib/practice-store.ts');
const practice = compile('app/api/practice/route.ts');
const history = compile('app/api/practice/history/route.ts');
const pricing = compile('lib/shop-pricing.ts');

test('free accounts get full practice access after 25 answers today', async () => {
  const ctx = await store.getUserPracticeContext(user.id);
  assert.equal(ctx.isPremium, true);
  assert.equal(ctx.dailyLimit, 0);
  assert.equal(ctx.dailyAnsweredCount, 25);
  const response = await practice.POST(new NextRequest('http://localhost/api/practice', {
    method: 'POST', body: JSON.stringify({ questionId: 'question', inputText: '42' }),
  }));
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.isCorrect, true);
  assert.equal(data.limitReached, false);
  assert.ok(queries.some(q => q.sql.includes('INSERT INTO public."PracticeAttempt"')));
});
test('history is available without a paid account and remains scoped to its owner', async () => {
  const response = await history.GET(new NextRequest('http://localhost/api/practice/history'));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).locked, false);
  const query = queries.find(q => q.sql.includes('FROM public."PracticeAttempt" pat'));
  assert.match(query.sql, /pat\."user_id" = \$1/);
  assert.equal(query.values[0], user.id);
});
test('every subtest remains available through the practice API for free accounts', async () => {
  const response = await practice.GET(new NextRequest('http://localhost/api/practice?subtest=PENALARAN_UMUM'));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).isPremium, true);
  const query = queries.find(q => q.sql.includes('UPPER(q."subtest")'));
  assert.ok(query.values.some(value => Array.isArray(value) && value.includes('PENALARAN_UMUM')));
});
test('retired Pass cannot be purchased by a direct package ID', async () => {
  await assert.rejects(pricing.getShopPackage(pool, 'pass'), { status: 404 });
});
test('login and Sandbox permissions still apply', async () => {
  user = null;
  assert.equal((await practice.GET(new NextRequest('http://localhost/api/practice'))).status, 401);
  assert.equal((await history.GET(new NextRequest('http://localhost/api/practice/history'))).status, 401);
  user = { id: 'free-student' };
  const feed = await store.getPracticeQuestions({ userId: user.id, target: 'SANDBOX' });
  assert.equal(feed.sandboxAuthorized, false);
  assert.deepEqual(feed.questions, []);
});
