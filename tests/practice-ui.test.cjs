const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const question = { id: 'question', content: 'Berapa 6 × 7?', type: 'SHORT_ANSWER',
  subtest: 'PENALARAN_UMUM', difficulty: 'EASY', options: [], hasSolution: true };
const solution = { id: 'solution', steps: [], staticContent: '42' };
const updates = {};
const noop = () => {};
const setter = key => value => { updates[key] = typeof value === 'function' ? value(updates[key] ?? {}) : value; };
const context = {
  isSandboxMode: false, sandboxAuthorized: true, sandboxTokenReady: true, authReady: true,
  authUid: 'free-student', questions: [question], activeQuestion: question, activeQuestionId: question.id,
  activeQuestionIndex: 0, isActiveShortAnswer: true, shortAnswerInput: '42', attempts: {}, currentAttempt: null,
  question: question.content, guidance: '', selectedOptionId: null, totalAnswered: 40, dailyAnsweredCount: 25,
  selectedSubtest: 'PENALARAN_UMUM', selectedDifficulty: 'ALL', selectedBatch: 'ALL', availableBatches: [],
  getAuthHeaders: async () => ({}), autoRevealedIdRef: { current: null }, viewMode: 'PRACTICE',
  contentMaxWidthClass: 'max-w-4xl', loading: false, subtestScrollRef: { current: null },
  handleScrollSubtests: noop, handleSubtestClick: noop, canScrollLeft: false, canScrollRight: false,
  setViewMode: noop,
};
for (const key of ['Questions', 'Loading', 'AvailableBatches', 'SandboxAuthorized', 'ActiveQuestionId',
  'DailyAnsweredCount', 'TotalAnswered', 'SelectedOptionId', 'ShortAnswerInput', 'Submitting', 'Skipping',
  'IsSolutionOpen', 'ApprovingId', 'Attempts', 'SelectedSubtest', 'SelectedBatch']) {
  context['set' + key] = setter(key);
}
const icon = props => React.createElement('svg', { className: props.className });
const react = { ...React, useEffect: noop, useCallback: fn => fn, useMemo: fn => fn(),
  useRef: value => ({ current: value }), useState: value => [typeof value === 'function' ? value() : value, noop] };
const cache = new Map();
const shopContext = { coinPackages: [{ id: 'coin', name: '1 coin', tokenAmount: 1, price: 15000 }],
  userBalance: 0, pendingCount: 0, loadingPackages: false, isModalOpened: false, showPendingDialog: false };
function compile(relative) {
  let filename = path.resolve(relative);
  if (!path.extname(filename)) filename += fs.existsSync(filename + '.ts') ? '.ts' : '.tsx';
  if (cache.has(filename)) return cache.get(filename).exports;
  const mod = new Module(filename, module);
  cache.set(filename, mod);
  mod.paths = Module._nodeModulePaths(process.cwd());
  const original = mod.require.bind(mod);
  mod.require = name => {
    if (name === 'react') return react;
    if (name === 'sonner') return { toast: { success: noop, error: noop, info: noop } };
    if (name.endsWith('/usePracticeController')) return { usePracticeController: () => context };
    if (name.endsWith('/useShopController')) return { useShopController: () => shopContext };
    if (name === '@/lib/auth-client') return { useSession: () => ({ data: null }) };
    if (name === '@/components/interactive-solution-deck') return {
      InteractiveSolutionDeck: () => React.createElement('div', null, 'Pembahasan lengkap'), renderMathContent: value => value };
    if (name === '@/components/practice-question-text') return { PracticeQuestionText: ({ content }) => React.createElement('div', null, content) };
    if (name === '@/modules/TryoutDetailModule/components/SubtestIcons') return {
      IconPU: icon, IconPK: icon, IconPM: icon, IconPBM: icon, IconPPU: icon, IconLBI: icon, IconLBE: icon,
      getSubtestInfo: () => ({ IconComponent: icon, fullName: 'Penalaran Umum', name: 'PU' }) };
    if (name.startsWith('@/')) return compile(name.slice(2));
    if (name.startsWith('.')) return compile(path.resolve(path.dirname(filename), name));
    return original(name);
  };
  mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText, filename);
  return mod.exports;
}
const { usePracticeQuestions } = compile('modules/LatihanModule/hooks/usePracticeQuestions.ts');
const { usePracticeActions } = compile('modules/LatihanModule/hooks/usePracticeActions.ts');
const { usePracticeSolutions } = compile('modules/LatihanModule/hooks/usePracticeSolutions.ts');

test('loading a specific subtest keeps free users on that subtest and loads questions', async () => {
  global.fetch = async url => {
    assert.ok(url.includes('subtest=PENALARAN_UMUM'));
    return { json: async () => ({ success: true, isPremium: false, questions: [question], dailyAnsweredCount: 25, totalAnswered: 40 }) };
  };
  await usePracticeQuestions(context).fetchQuestions();
  assert.deepEqual(updates.Questions, [question]);
  assert.equal(updates.ActiveQuestionId, question.id);
});
test('submitting after 25 answers records the answer and opens its solution', async () => {
  global.fetch = async () => ({ ok: true, status: 200, json: async () => ({ success: true,
    isPremium: false, isCorrect: true, correctAnswerText: '42', solution, dailyAnsweredCount: 26, totalAnswered: 41 }) });
  await usePracticeActions(context).handleSubmitAnswer();
  assert.equal(updates.Attempts[question.id].isCorrect, true);
  assert.equal(updates.IsSolutionOpen, true);
  assert.equal(updates.TotalAnswered, 41);
});
test('free users can reveal solutions without a daily quota', async () => {
  await usePracticeSolutions(context).handleRevealSolution();
  assert.equal(updates.Attempts[question.id].isRevealOnly, true);
  assert.deepEqual(updates.Attempts[question.id].solution, solution);
});
test('practice page shows full access and unlocked history without a purchase prompt', () => {
  const { LatihanModule } = compile('modules/LatihanModule/index.tsx');
  const html = renderToStaticMarkup(React.createElement(LatihanModule, {}));
  assert.match(html, /Akses Lengkap/);
  assert.match(html, /Riwayat &amp; Pembahasan/);
  assert.match(html, /Latihan tanpa batas kuota harian/);
  assert.ok(!/Premium Pass|premium-pass|Limit 10 Soal|Buka Unlimited/.test(html));
  assert.match(html, /Penalaran Umum/);
});
test('landing page and shop offer coin packages without Premium Pass', () => {
  const Landing = compile('modules/LandingPageModule/index.tsx').default;
  const Shop = compile('modules/ShopModule/index.tsx').default;
  for (const Component of [Landing, Shop]) {
    const html = renderToStaticMarkup(React.createElement(Component));
    assert.ok(!/Premium Pass|PREMIUM PASS|Monthly pass|Ambil Premium/.test(html));
    assert.match(html, /coin/i);
  }
});
