const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createCompiler } = require('./helpers/compile-module.cjs');
const compile = createCompiler({
  'next/link': ({ children, ...props }) => React.createElement('a', props, children),
});
const { toLandingTryoutSlots } = compile('modules/LandingPageModule/utils/tryout-slots.ts');
const { getLandingTryouts } = compile('lib/api/landing-tryouts.ts');
const { TryoutSlotCard } = compile('components/ui/tryout-slot.tsx');
const now = Date.parse('2026-11-30T02:00:00Z');
const fixture = (overrides = {}) => ({
  id: 'actual-id', number: '23', badge: 'SNBT 2027', title: 'Tryout #1 Road to UTBK 2027', isPublic: true,
  scheduledStart: '2026-11-29T17:00:00Z', scheduledEnd: '2026-12-01T17:00:00Z',
  solutionPrice: 3, participants: 42, registrationOpen: true, ...overrides,
});

test('cards render actual facts and WIB dates with a detail link', () => {
  const [slot] = toLandingTryoutSlots([fixture()], now);
  const html = renderToStaticMarkup(React.createElement(TryoutSlotCard, { slot }));
  for (const value of ['SNBT 2027', 'Tryout #1 Road to UTBK 2027', '30 Nov 2026',
    'Selesai 2 Des 2026', '00.00 WIB', 'Pembahasan 3 coin', '42 peserta terdaftar',
    'Berlangsung', 'Daftar gratis', 'href="/tryout/actual-id"']) assert.ok(html.includes(value), value);
  assert.ok(!html.includes('Tryout #23'), 'internal catalog code must not conflict with the actual title');
});

test('end boundary and lifecycle registration closure remove the registration CTA', () => {
  const input = fixture();
  const [ended] = toLandingTryoutSlots([input], Date.parse(input.scheduledEnd));
  assert.equal(ended.state, 'done');
  assert.equal(ended.actionLabel, 'Lihat tryout');
  const [closed] = toLandingTryoutSlots([fixture({ registrationOpen: false })], now);
  assert.equal(closed.actionLabel, 'Lihat tryout');
  const [future] = toLandingTryoutSlots([input], Date.parse(input.scheduledStart) - 1);
  assert.equal(future.state, 'upcoming');
  const [started] = toLandingTryoutSlots([input], Date.parse(input.scheduledStart));
  assert.equal(started.state, 'open');
});

test('unknown dates stay unannounced and zero-price discussion stays free', () => {
  const [slot] = toLandingTryoutSlots([fixture({ scheduledStart: null, scheduledEnd: null, solutionPrice: 0 })], now);
  assert.equal(slot.displayDate, 'Jadwal segera diumumkan');
  assert.equal(slot.scheduleLabel, '');
  assert.equal(slot.state, 'upcoming');
  assert.equal(slot.subtestInfo, 'Pembahasan gratis');
  assert.deepEqual(toLandingTryoutSlots([], now), []);
});

test('six relevant published cards prioritize current and nearest upcoming over old schedules', () => {
  const old = Array.from({ length: 7 }, (_, i) => fixture({ id: `old-${i}`, scheduledEnd: `2026-11-${10 + i}T00:00:00Z` }));
  const future = fixture({ id: 'future', scheduledStart: '2026-12-05T00:00:00Z', scheduledEnd: null });
  const slots = toLandingTryoutSlots([...old, future, fixture(), fixture({ id: 'private', isPublic: false })], now);
  assert.equal(slots.length, 6);
  assert.deepEqual(slots.slice(0, 3).map((slot) => slot.id), ['actual-id', 'future', 'old-6']);
  assert.ok(!slots.some((slot) => slot.id === 'private'));
});

test('public catalog requests omit session credentials, bypass cache, and reject errors', async (t) => {
  t.mock.method(global, 'fetch', async (url, options) => {
    assert.equal(url, '/api/proxy/tryout');
    assert.equal(options.credentials, 'omit');
    assert.equal(options.cache, 'no-store');
    return { ok: true, json: async () => [fixture(), fixture({ isPublic: false })] };
  });
  assert.equal((await getLandingTryouts()).length, 1);
  global.fetch.mock.mockImplementation(async () => ({ ok: false }));
  await assert.rejects(getLandingTryouts());
});
