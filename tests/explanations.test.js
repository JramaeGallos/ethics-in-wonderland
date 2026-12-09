/* Explanation data tests (P26.1, README D52). Run from site/: node --test
 *
 * Every decision variable has the updated document's justification, its
 * who-gains-and-who-loses paragraph, its course concepts and a trade-off;
 * every interaction has who gains, who loses, a trade-off and concepts.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const variables = require('../js/data/variables.js');
const interactions = require('../js/data/interactions.js');
const explanations = require('../js/data/explanations.js');

function text(s) { return typeof s === 'string' && s.trim().length > 40; }

test('each of the 8 variables has justification, gains and losses, concepts and trade-off', () => {
  assert.equal(variables.length, 8);
  variables.forEach((v) => {
    const e = explanations.variables[v.id];
    assert.ok(e, v.id + ' has an entry');
    assert.ok(text(e.justification), v.id + ' justification');
    assert.ok(text(e.gainsLosses), v.id + ' gains and losses');
    assert.ok(Array.isArray(e.concepts) && e.concepts.length >= 3, v.id + ' concepts');
    e.concepts.forEach((c) => assert.ok(/^[A-Z]/.test(c) && !/^and /.test(c), v.id + ' concept "' + c + '"'));
    assert.equal(e.tradeoff, v.definition, v.id + ' trade-off is the Screening Logic definition');
  });
});

test('no entry for a variable that does not exist', () => {
  const ids = variables.map((v) => v.id).sort();
  assert.deepEqual(Object.keys(explanations.variables).sort(), ids);
});

test('each interaction has who gains, who loses, trade-off and concepts', () => {
  assert.equal(interactions.length, 8);
  interactions.forEach((x) => {
    const e = explanations.interactions[x.id];
    assert.ok(text(e.gains) && text(e.losses) && text(e.tradeoff), x.id + ' explanation');
    assert.ok(Array.isArray(x.concepts) && x.concepts.length >= 3, x.id + ' concepts');
  });
  // 5a-5c share Interaction 5's concepts.
  const five = interactions.filter((x) => /^5/.test(x.id)).map((x) => x.concepts);
  assert.equal(five.length, 3);
  five.forEach((c) => assert.deepEqual(c, five[0]));
});
