/* Indicator tests (P3.2). Run from site/: node --test
 *
 * TABLE and INTERACTIONS below are independent copies of the Scoring &
 * Dashboard tables (PDF pp. 15–17), not read from js/data, so a typo in the
 * data file shows up as a failure here.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const engine = require('../js/engine.js');
const variables = require('../js/data/variables.js');
const matrix = require('../js/data/matrix.js');

const COLS = ['fairness', 'accountability', 'inclusivity', 'transparency', 'sustainability', 'dataPrivacy', 'workerWellbeing'];

// Scoring & Dashboard matrix, one row per option. '' = blank cell (counts as 0).
const TABLE = [
  ['criteria/balanced', '+15', '', '', '', '', '', ''],
  ['criteria/qualification-heavy', '-10', '', '-5', '', '', '-5', ''],
  ['criteria/experience-heavy', '-10', '', '-5', '', '', '-5', ''],
  ['criteria/competency-heavy', '+20', '', '+10', '', '', '-5', ''],
  ['strictness/lenient', '-15', '', '+5', '', '', '', '-5'],
  ['strictness/moderate', '0', '', '0', '', '', '', '0'],
  ['strictness/strict', '-5', '', '-5', '', '', '', '+15'],
  ['oversight/fully-automated', '-5', '-20', '-5', '', '-5', '', '+10'],
  ['oversight/review-flagged', '+5', '+5', '+5', '', '0', '', '-5'],
  ['oversight/review-all', '+5', '+10', '+15', '', '-15', '', '-20'],
  ['explanation/result-only', '', '-15', '', '-25', '', '0', '0'],
  ['explanation/reasons-given', '', '+5', '', '+10', '', '-10', '-5'],
  ['explanation/reasons-appeal', '', '+10', '', '+10', '', '-15', '-20'],
  ['accommodation/standardized', '+20', '', '-10', '', '+10', '0', '+20'],
  ['accommodation/accommodations', '+10', '', '+20', '', '-5', '-20', '-15'],
  ['dataScope/minimum', '', '', '', '', '', '+25', '0'],
  ['dataScope/extended', '', '', '', '', '', '-15', '-5'],
  ['biasAudit/none', '-10', '0', '', '', '0', '', '+10'],
  ['biasAudit/annual', '+10', '+15', '', '', '-10', '', '-15'],
  ['biasAudit/continuous', '+20', '+20', '', '', '-25', '', '-25'],
  ['modelScale/lightweight', '', '', '', '', '-5', '', '+15'],
  ['modelScale/large', '', '', '', '', '-25', '', '+25']
];

// Scoring & Dashboard interaction table (README §4).
const INTERACTIONS = {
  '1': { when: { strictness: 'strict', oversight: 'fully-automated' }, points: { fairness: -10, accountability: -15 } },
  '2': { when: { criteria: 'experience-heavy', strictness: 'strict' }, points: { fairness: -10 } },
  '3': { when: { criteria: 'competency-heavy', accommodation: 'standardized' }, points: { inclusivity: -15, fairness: -10 } },
  '4': { when: { oversight: 'review-flagged', explanation: 'reasons-appeal' }, points: { transparency: 10, accountability: 10 } },
  '5a': { when: { dataScope: 'extended', biasAudit: 'none' }, points: { fairness: -15 } },
  '5b': { when: { dataScope: 'extended', biasAudit: 'annual' }, points: { fairness: -5, dataPrivacy: -10 } },
  '5c': { when: { dataScope: 'extended', biasAudit: 'continuous' }, points: { fairness: 0, dataPrivacy: -10 } },
  '6': { when: { modelScale: 'large', dataScope: 'extended' }, points: { sustainability: -10, dataPrivacy: -10 } }
};

function allSelections() {
  let out = [{}];
  for (const v of variables) {
    const next = [];
    for (const s of out) for (const o of v.options) next.push({ ...s, [v.id]: o.id });
    out = next;
  }
  return out;
}

test('the table copy covers every option exactly once', () => {
  const opts = variables.flatMap((v) => v.options.map((o) => v.id + '/' + o.id));
  assert.deepEqual(TABLE.map((r) => r[0]), opts);
});

test('every matrix cell matches the Scoring & Dashboard table (blank = left out, "0" = 0)', () => {
  for (const [key, ...cells] of TABLE) {
    const [v, o] = key.split('/');
    COLS.forEach((col, j) => {
      const expected = cells[j] === '' ? undefined : Number(cells[j]);
      assert.equal(matrix[v][o][col], expected, `${key} ${col}`);
    });
    assert.deepEqual(Object.keys(matrix[v][o]).filter((c) => !COLS.includes(c)), [], `${key} has an unknown column`);
  }
});

test('one option at a time: the engine adds exactly that row of the table', () => {
  const base = engine.defaultSelection();
  for (const [key, ...cells] of TABLE) {
    const [v, o] = key.split('/');
    const r = engine.computeIndicators({ ...base, [v]: o });
    COLS.forEach((col, j) => {
      assert.equal(r.deltasByVariable[v][col], cells[j] === '' ? 0 : Number(cells[j]), `${key} ${col}`);
    });
  }
});

test('each interaction fires only on its exact condition (all 2,592 selections)', () => {
  const sels = allSelections();
  assert.equal(sels.length, 2592);
  for (const s of sels) {
    const fired = engine.computeIndicators(s).firedInteractions.map((x) => x.id).sort();
    const expected = Object.keys(INTERACTIONS)
      .filter((id) => Object.entries(INTERACTIONS[id].when).every(([v, o]) => s[v] === o))
      .sort();
    assert.deepEqual(fired, expected, JSON.stringify(s));
  }
});

test('interaction points match the table', () => {
  for (const s of allSelections()) {
    for (const x of engine.computeIndicators(s).firedInteractions) {
      assert.deepEqual(x.points, INTERACTIONS[x.id].points, x.id);
    }
  }
});

test('5a, 5b and 5c are mutually exclusive', () => {
  for (const s of allSelections()) {
    const fives = engine.computeIndicators(s).firedInteractions.filter((x) => x.id[0] === '5');
    assert.ok(fives.length <= 1, JSON.stringify(s));
  }
});

test('stacking adds up: interactions 1 + 2 + 5a on Fairness', () => {
  const s = {
    ...engine.defaultSelection(),
    criteria: 'experience-heavy',
    strictness: 'strict',
    oversight: 'fully-automated',
    dataScope: 'extended',
    biasAudit: 'none'
  };
  const r = engine.computeIndicators(s);
  assert.deepEqual(r.firedInteractions.map((x) => x.id).sort(), ['1', '2', '5a']);
  assert.equal(r.interactionTotals.fairness, -10 + -10 + -15);
  // Baseline 50; matrix: Experience-heavy -10, Strict -5, Fully automated -5, Standardized +20, None -10 = -10
  assert.equal(r.raw.fairness, 50 - 10 - 35);
  assert.equal(r.scores.fairness, 5);
});

// Tiny fixture model for the 0–100 clamp (README 3.2, F4).
function fixture(points) {
  return {
    indicators: [{ id: 'x', name: 'X' }],
    variables: [{ id: 'v', options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] }],
    matrix: { v: { a: { x: points }, b: {} } },
    interactions: [{ id: 'i', when: { v: 'a' }, points: { x: points } }]
  };
}

test('every indicator starts at the baseline of 50', () => {
  assert.equal(engine.START, 50);
  assert.equal(engine.computeIndicators({ v: 'b' }, fixture(-60)).scores.x, 50);
});

test('clamp at 0: a total below 0 shows as 0', () => {
  const r = engine.computeIndicators({ v: 'a' }, fixture(-30));
  assert.equal(r.raw.x, -10);
  assert.equal(r.scores.x, 0);
  assert.equal(engine.computeIndicators({ v: 'a' }, fixture(-25)).scores.x, 0);
  assert.equal(engine.computeIndicators({ v: 'a' }, fixture(-20)).scores.x, 10);
});

test('clamp at 100: a total above 100 shows as 100', () => {
  const r = engine.computeIndicators({ v: 'a' }, fixture(30));
  assert.equal(r.raw.x, 110);
  assert.equal(r.scores.x, 100);
  assert.equal(engine.computeIndicators({ v: 'a' }, fixture(25)).scores.x, 100);
  assert.equal(engine.computeIndicators({ v: 'a' }, fixture(20)).scores.x, 90);
});

test('all 2,592 selections stay within 0–100', () => {
  for (const s of allSelections()) {
    for (const v of Object.values(engine.computeIndicators(s).scores)) assert.ok(v >= 0 && v <= 100);
  }
});

test('the default selection (D7) gives the hand-computed scores', () => {
  const d = engine.defaultSelection();
  assert.deepEqual(d, {
    criteria: 'balanced', strictness: 'lenient', oversight: 'fully-automated', explanation: 'result-only',
    accommodation: 'standardized', dataScope: 'minimum', biasAudit: 'none', modelScale: 'lightweight'
  });
  const r = engine.computeIndicators(d);
  assert.deepEqual(r.firedInteractions, []);
  assert.deepEqual(r.scores, {
    fairness: 50 + 15 - 15 - 5 + 20 - 10,                // 55
    accountability: 50 - 20 - 15 + 0,                    // 15
    inclusivity: 50 + 5 - 5 - 10,                        // 40
    transparency: 50 - 25,                               // 25
    sustainability: 50 - 5 + 10 + 0 - 5,                 // 50
    dataPrivacy: 50 + 0 + 0 + 25,                        // 75
    workerWellbeing: 50 - 5 + 10 + 0 + 20 + 0 + 10 + 15  // 100 (exactly at the cap)
  });
});

test('diff gives the change per indicator', () => {
  assert.deepEqual(engine.diff({ a: 5, b: -10 }, { a: -10, b: -10 }), { a: -15, b: 0 });
});

test('an unknown option is rejected', () => {
  assert.throws(() => engine.computeIndicators({ ...engine.defaultSelection(), strictness: 'harsh' }));
});
