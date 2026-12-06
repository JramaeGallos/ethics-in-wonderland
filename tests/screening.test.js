/* Screening tests (P3.3). Run from site/: node --test
 *
 * Part 1 checks the site's own data: while README 5.1–5.9 are undecided,
 * every result is pending and no score or outcome is shown.
 * Part 2 uses FIXTURE values made up for this test only (they are not in the
 * site and are not proposals for the real answers) to check that the
 * gate -> criteria -> safeguards -> outcome flow works once values exist.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const engine = require('../js/engine.js');
const site = {
  indicators: require('../js/data/indicators.js'),
  variables: require('../js/data/variables.js'),
  matrix: require('../js/data/matrix.js'),
  interactions: require('../js/data/interactions.js'),
  applicants: require('../js/data/applicants.js'),
  screening: require('../js/data/screening.js')
};

function allSelections() {
  let out = [{}];
  for (const v of site.variables) {
    const next = [];
    for (const s of out) for (const o of v.options) next.push({ ...s, [v.id]: o.id });
    out = next;
  }
  return out;
}

const D = engine.defaultSelection();

// ---- Part 1: the real data is pending ----------------------------------

test('default setting: each applicant is pending with the decisions it needs', () => {
  assert.deepEqual(engine.computeScreening(D, 'A'), {
    status: 'pending',
    missing: ['README 5.1', 'README 5.2', 'README 5.4', 'README 5.6', 'README 5.7', 'README 5.9']
  });
  assert.deepEqual(engine.computeScreening(D, 'B').missing,
    ['README 5.1', 'README 5.2', 'README 5.4', 'README 5.6', 'README 5.7']);
  assert.deepEqual(engine.computeScreening(D, 'C').missing,
    ['README 5.1', 'README 5.2', 'README 5.4', 'README 5.6', 'README 5.7', 'README 5.8']);
});

test('missing lists only what the setting reads (5.3 only when an interaction fires, 5.5 only under review)', () => {
  const s = { ...D, oversight: 'review-all', strictness: 'strict', accommodation: 'accommodations', explanation: 'reasons-given' };
  assert.deepEqual(engine.computeScreening(s, 'B').missing, ['README 5.1', 'README 5.2', 'README 5.5', 'README 5.6', 'README 5.7']);
  const fires = { ...D, strictness: 'strict' }; // Interaction 1 fires
  assert.ok(engine.computeScreening(fires, 'B').missing.includes('README 5.3'));
});

test('no fake result: every selection and applicant is pending today', () => {
  for (const s of allSelections()) {
    for (const a of ['A', 'B', 'C']) {
      const r = engine.computeScreening(s, a);
      assert.equal(r.status, 'pending');
      assert.ok(!('score' in r) && !('outcome' in r));
      assert.ok(r.missing.length > 0);
    }
  }
});

// ---- Part 2: fixture data, flow only -------------------------------------

function fixture(overrides) {
  const sc = {
    ...site.screening,
    weights: {
      'balanced': { qualification: 1, experience: 1, competency: 1 },
      'qualification-heavy': { qualification: 2, experience: 1, competency: 1 },
      'experience-heavy': { qualification: 1, experience: 2, competency: 1 },
      'competency-heavy': { qualification: 1, experience: 1, competency: 2 }
    },
    safeguardInteractions: [],
    fullyAutomatedBand: 'review',
    reviewAll: { everyResultToReview: false },
    reviewFlagged: { flags: [] },
    flagRules: [],
    accommodationUnderStandardized: { forcesReview: true, penalty: 0 },
    reviewBandNoticeUnderResultOnly: false,
    ...(overrides.screening || {})
  };
  const people = {
    A: { scores: { qualification: 90, experience: 40, competency: 80 }, passesLET: true }, // balanced: 70
    B: { scores: { qualification: 80, experience: 95, competency: 80 }, passesLET: true }, // balanced: 85
    C: { scores: { qualification: 80, experience: 70, competency: 75 }, passesLET: true }, // balanced: 75
    ...(overrides.applicants || {})
  };
  return {
    ...site,
    screening: sc,
    applicants: site.applicants.map((a) => ({ ...a, ...people[a.id], profile: 'fixture' }))
  };
}

const F = fixture({});
const outcome = (r) => r.outcome.id;
const reasonIds = (r) => r.reasons.map((x) => x.id);

test('fixture: the result is no longer pending and runs all three steps', () => {
  const r = engine.computeScreening({ ...D, oversight: 'review-flagged' }, 'B', F);
  assert.equal(r.status, 'ok');
  assert.deepEqual(Object.keys(r.steps), ['gate', 'criteria', 'safeguards']);
  assert.equal(r.score, 85);
  assert.equal(r.band, 'proceed');
  assert.equal(outcome(r), 'proceed');
  assert.equal(r.outcome.name, 'Proceed');
});

test('fixture step 1: failing the LET gate gives Do Not Proceed before any scoring', () => {
  const f = fixture({ applicants: { B: { scores: { qualification: 99, experience: 99, competency: 99 }, passesLET: false } } });
  const r = engine.computeScreening(D, 'B', f);
  assert.equal(outcome(r), 'not-proceed');
  assert.equal(r.score, null);
  assert.deepEqual(reasonIds(r), ['gate-failed']);
  assert.deepEqual(Object.keys(r.steps), ['gate']);
});

test('fixture step 2: weights and §IV.C thresholds (60/70/80, review bands 50/60/70)', () => {
  // A scores 70 under Balanced.
  assert.equal(outcome(engine.computeScreening({ ...D, strictness: 'lenient' }, 'A', F)), 'proceed');
  assert.equal(outcome(engine.computeScreening({ ...D, strictness: 'moderate' }, 'A', F)), 'proceed');
  const strict = engine.computeScreening({ ...D, strictness: 'strict' }, 'A', F);
  assert.equal(strict.band, 'review');
  assert.equal(outcome(strict), 'review');
  // Experience-heavy: (90 + 80 + 80) / 4 = 62.5 -> below the Strict band.
  const low = engine.computeScreening({ ...D, strictness: 'strict', criteria: 'experience-heavy' }, 'A', F);
  assert.equal(low.score, 62.5);
  assert.equal(low.band, 'below');
  assert.equal(outcome(low), 'not-proceed');
  assert.deepEqual(reasonIds(low), ['below-band']);
});

test('fixture step 3: Fully automated review band follows README 5.4', () => {
  const s = { ...D, strictness: 'strict' }; // A at 70, Fully automated
  assert.equal(outcome(engine.computeScreening(s, 'A', F)), 'review');
  const f = fixture({ screening: { fullyAutomatedBand: 'not-proceed' } });
  const r = engine.computeScreening(s, 'A', f);
  assert.equal(outcome(r), 'not-proceed');
  assert.deepEqual(reasonIds(r), ['review-band-no-reviewer']);
});

test('fixture step 3: an accommodation request forces Human Review above the threshold (§IV.D C)', () => {
  const r = engine.computeScreening({ ...D, accommodation: 'accommodations' }, 'C', F);
  assert.equal(r.band, 'proceed');
  assert.equal(outcome(r), 'review');
  assert.deepEqual(reasonIds(r), ['accommodation']);
});

test('fixture step 3: README 5.8 decides C under Standardized assessment only', () => {
  const f = fixture({ screening: { accommodationUnderStandardized: { forcesReview: false, penalty: 10 } } });
  const r = engine.computeScreening(D, 'C', f); // 75 - 10 = 65, Lenient -> proceed
  assert.equal(r.score, 65);
  assert.equal(outcome(r), 'proceed');
});

test('fixture step 3: flags, safeguard interactions and Review all', () => {
  const flagged = fixture({ screening: { flagRules: [{ id: 'f1', label: 'Fixture flag', applicants: ['B'] }] } });
  assert.deepEqual(reasonIds(engine.computeScreening(D, 'B', flagged)), ['flag']);

  const onlyUnderFlagged = fixture({ screening: { reviewFlagged: { flags: [{ id: 'f2', label: 'x', applicants: ['B'] }] } } });
  assert.equal(outcome(engine.computeScreening(D, 'B', onlyUnderFlagged)), 'proceed');
  assert.equal(outcome(engine.computeScreening({ ...D, oversight: 'review-flagged' }, 'B', onlyUnderFlagged)), 'review');

  const safeguard = fixture({ screening: { safeguardInteractions: ['1'] } });
  const r = engine.computeScreening({ ...D, strictness: 'strict' }, 'B', safeguard); // Interaction 1 fires
  assert.deepEqual(r.reasons, [{ id: 'safeguard', interaction: '1' }]);

  const all = fixture({ screening: { reviewAll: { everyResultToReview: true } } });
  assert.equal(outcome(engine.computeScreening({ ...D, oversight: 'review-all' }, 'B', all)), 'review');
});

test('fixture: A\'s review-band notice follows README 5.9 under Result only', () => {
  const s = { ...D, strictness: 'strict' };
  assert.deepEqual(engine.computeScreening({ ...s, explanation: 'reasons-given' }, 'A', F).notices,
    [site.screening.reviewBandNotices.A]);
  assert.deepEqual(engine.computeScreening(s, 'A', F).notices, []);
  const yes = fixture({ screening: { reviewBandNoticeUnderResultOnly: true } });
  assert.equal(engine.computeScreening(s, 'A', yes).notices.length, 1);
  assert.deepEqual(engine.computeScreening({ ...s, explanation: 'reasons-given' }, 'B', F).notices, []);
});

test('fixture: a value the setting does not read can stay pending', () => {
  const f = fixture({ screening: { fullyAutomatedBand: { status: 'pending', ref: 'README 5.4' } } });
  assert.equal(engine.computeScreening({ ...D, oversight: 'review-flagged' }, 'B', f).status, 'ok');
  assert.deepEqual(engine.computeScreening(D, 'B', f), { status: 'pending', missing: ['README 5.4'] });
});
