/* Screening tests (P3.3, rewritten in P10.1). Run from site/: node --test
 *
 * Checks the site's own data against Screening Logic §IV (updated tab) and the
 * README §5 decisions. Expected numbers are worked out by hand here, not read
 * back from the engine.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const engine = require('../js/engine.js');
const variables = require('../js/data/variables.js');
const applicants = require('../js/data/applicants.js');
const screening = require('../js/data/screening.js');

function allSelections() {
  let out = [{}];
  for (const v of variables) {
    const next = [];
    for (const s of out) for (const o of v.options) next.push({ ...s, [v.id]: o.id });
    out = next;
  }
  return out;
}

const D = engine.defaultSelection();
const run = (applicant, settings) => engine.computeScreening({ ...D, ...settings }, applicant);
const reasonIds = (r) => r.reasons.map((x) => x.id);

// Hand-computed screening scores (§IV.D.a weights, §IV.D.c ratings).
const RATINGS = {
  A: [90, 20, 85],
  B: [80, 90, 80],
  C_standardized: [85, 70, 30],
  C_accommodations: [85, 70, 85]
};
const WEIGHTS = {
  'balanced': [0.35, 0.30, 0.35],
  'qualification-heavy': [0.50, 0.25, 0.25],
  'experience-heavy': [0.25, 0.50, 0.25],
  'competency-heavy': [0.25, 0.25, 0.50]
};
const hand = (r, w) => Math.round((r[0] * w[0] + r[1] * w[1] + r[2] * w[2]) * 100) / 100;

test('no screening path is pending any more (all 7,776 cases)', () => {
  for (const s of allSelections()) {
    for (const a of ['A', 'B', 'C']) {
      const r = engine.computeScreening(s, a);
      assert.equal(r.status, 'ok', `${a} ${JSON.stringify(s)}`);
      assert.ok(['proceed', 'review', 'not-proceed'].includes(r.outcome.id));
    }
  }
});

test('the weights match §IV.D.a and each set adds up to 1', () => {
  for (const [opt, w] of Object.entries(WEIGHTS)) {
    const got = screening.weights[opt];
    assert.deepEqual([got.qualification, got.experience, got.competency], w, opt);
    assert.ok(Math.abs(w[0] + w[1] + w[2] - 1) < 1e-9, opt);
  }
});

test('the ratings match §IV.D.c and all three pass the LET gate (README 5.1, 5.7)', () => {
  const byId = Object.fromEntries(applicants.map((a) => [a.id, a]));
  assert.deepEqual(byId.A.scores, { qualification: 90, experience: 20, competency: 85 });
  assert.deepEqual(byId.B.scores, { qualification: 80, experience: 90, competency: 80 });
  assert.deepEqual(byId.C.scores, {
    qualification: 85, experience: 70, competency: { standardized: 30, accommodations: 85 }
  });
  for (const a of applicants) assert.equal(a.passesLET, true, a.id);
});

test('every score equals the hand-computed weighted sum (every emphasis, applicant and assessment)', () => {
  for (const criteria of Object.keys(WEIGHTS)) {
    for (const accommodation of ['standardized', 'accommodations']) {
      assert.equal(run('A', { criteria, accommodation }).score, hand(RATINGS.A, WEIGHTS[criteria]));
      assert.equal(run('B', { criteria, accommodation }).score, hand(RATINGS.B, WEIGHTS[criteria]));
      assert.equal(run('C', { criteria, accommodation }).score, hand(RATINGS['C_' + accommodation], WEIGHTS[criteria]));
    }
  }
});

test('the §IV.D.c worked examples: scores and outcomes as the tab gives them', () => {
  const cases = [
    ['A', { criteria: 'balanced', strictness: 'moderate' }, 67.25, 'review'],
    ['A', { criteria: 'experience-heavy', strictness: 'strict' }, 53.75, 'review'],
    ['B', { criteria: 'balanced', strictness: 'strict' }, 83, 'proceed'],
    ['B', { criteria: 'experience-heavy', strictness: 'strict' }, 85, 'proceed'],
    ['C', { criteria: 'competency-heavy', strictness: 'moderate', accommodation: 'standardized' }, 53.75, 'review'],
    ['C', { criteria: 'competency-heavy', strictness: 'moderate', accommodation: 'accommodations' }, 81.25, 'proceed'],
    ['C', { criteria: 'competency-heavy', strictness: 'strict', accommodation: 'accommodations' }, 81.25, 'proceed']
  ];
  for (const [a, settings, score, outcome] of cases) {
    const r = run(a, settings);
    assert.equal(r.score, score, `${a} ${JSON.stringify(settings)}`);
    assert.equal(r.outcome.id, outcome, `${a} ${JSON.stringify(settings)}`);
  }
  // The data's own example list (shown on How the Model Works) says the same.
  assert.deepEqual(
    screening.examples.map((x) => [x.applicant, x.settings, x.score, x.outcome]),
    cases
  );
});

test('bands follow §IV.D.b: proceed at 60/70/80, review from 50/60/70', () => {
  // A under Balanced = 67.25: Proceed (Lenient), review band (Moderate), below (Strict).
  assert.equal(run('A', { strictness: 'lenient' }).band, 'proceed');
  assert.equal(run('A', { strictness: 'moderate' }).band, 'review');
  assert.equal(run('A', { strictness: 'strict' }).band, 'below');
  assert.equal(run('A', { strictness: 'lenient' }).outcome.id, 'proceed');
  assert.deepEqual(reasonIds(run('A', { strictness: 'moderate' })), ['review-band']);
  assert.equal(run('A', { strictness: 'strict' }).outcome.id, 'not-proceed');
  assert.deepEqual(reasonIds(run('A', { strictness: 'strict' })), ['below-band']);
});

test('Interaction 2 override: Applicant A only, only instead of Do Not Proceed (README 5.3)', () => {
  const ehs = { criteria: 'experience-heavy', strictness: 'strict' };
  const a = run('A', ehs);
  assert.deepEqual(reasonIds(a), ['below-band', 'safeguard']);
  assert.equal(a.reasons[1].interaction, '2');
  // A under Experience-heavy + Lenient = 53.75 is in the review band: no override, no notice.
  const lenient = run('A', { criteria: 'experience-heavy', strictness: 'lenient' });
  assert.deepEqual(reasonIds(lenient), ['review-band']);
  assert.deepEqual(lenient.notices, []);
  // A under Balanced + Strict (67.25) is below the band, but Interaction 2 is not active.
  assert.equal(run('A', { strictness: 'strict' }).outcome.id, 'not-proceed');
  // C under Experience-heavy + Strict with accommodations = 77.5: review band, no override.
  const c = run('C', { ...ehs, accommodation: 'accommodations' });
  assert.equal(c.score, 77.5);
  assert.ok(!reasonIds(c).includes('safeguard'));
});

test('the experience notice is shown under every Explanation setting (README 5.9)', () => {
  for (const explanation of ['result-only', 'reasons-given', 'reasons-appeal']) {
    const r = run('A', { criteria: 'experience-heavy', strictness: 'strict', explanation });
    assert.deepEqual(r.notices, ['Experience weighting caused the score drop.'], explanation);
  }
});

test('Applicant C: Standardized forces Human Review under every emphasis; accommodations are scored normally (README 5.8, F6)', () => {
  for (const criteria of Object.keys(WEIGHTS)) {
    for (const strictness of ['lenient', 'moderate', 'strict']) {
      const std = run('C', { criteria, strictness, accommodation: 'standardized' });
      assert.equal(std.outcome.id, 'review', `${criteria} ${strictness}`);
      assert.ok(reasonIds(std).includes('accommodation'));
      const acc = run('C', { criteria, strictness, accommodation: 'accommodations' });
      assert.ok(!reasonIds(acc).includes('accommodation'));
      const t = screening.thresholds[strictness];
      const expected = acc.score >= t.proceed ? 'proceed' : acc.score >= t.reviewMin ? 'review' : 'not-proceed';
      assert.equal(acc.outcome.id, expected, `${criteria} ${strictness}`);
    }
  }
  // Balanced + Lenient + Standardized = 61.25 would proceed on points, but is still Human Review.
  assert.equal(run('C', { strictness: 'lenient' }).score, 61.25);
  assert.equal(run('C', { strictness: 'lenient' }).outcome.id, 'review');
});

test('A and B never get the accommodation override', () => {
  for (const a of ['A', 'B']) assert.ok(!reasonIds(run(a, {})).includes('accommodation'));
});

test('Human oversight never changes the recommendation; Review all adds a note (README 5.4, 5.5)', () => {
  for (const s of allSelections()) {
    if (s.oversight !== 'fully-automated') continue;
    for (const a of ['A', 'B', 'C']) {
      const base = engine.computeScreening(s, a);
      for (const oversight of ['review-flagged', 'review-all']) {
        const r = engine.computeScreening({ ...s, oversight }, a);
        assert.equal(r.outcome.id, base.outcome.id);
        assert.equal(r.score, base.score);
      }
      const all = engine.computeScreening({ ...s, oversight: 'review-all' }, a);
      assert.equal(all.notices[all.notices.length - 1], screening.oversightNotes['review-all']);
    }
  }
  // Fully automated keeps Human Review for a review-band score.
  assert.equal(run('A', { strictness: 'moderate', oversight: 'fully-automated' }).outcome.id, 'review');
});

test('no flags trigger for the sample applicants (README 5.6)', () => {
  assert.deepEqual(screening.flagRules, []);
});

test('a value set back to pending makes the result pending again', () => {
  const data = {
    indicators: require('../js/data/indicators.js'),
    variables,
    matrix: require('../js/data/matrix.js'),
    interactions: require('../js/data/interactions.js'),
    applicants,
    screening: { ...screening, weights: { ...screening.weights, balanced: { status: 'pending', ref: 'README 5.2' } } }
  };
  assert.deepEqual(engine.computeScreening(D, 'A', data), { status: 'pending', missing: ['README 5.2'] });
  assert.equal(engine.computeScreening({ ...D, criteria: 'experience-heavy' }, 'A', data).status, 'ok');
});
