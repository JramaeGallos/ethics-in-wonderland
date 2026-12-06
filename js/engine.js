/* Calculation engine (P3.1, P3.3). Pure functions, no DOM access.
 *
 * Every model value comes from js/data/*.js. Each function takes an optional
 * `data` argument (same shape as Sim.data) so tests can pass fixture data;
 * without it, the site's own data is used.
 *
 * Indicator calculation rule (README 3.1–3.5, F1, F3):
 *   1. Every indicator starts at 0.
 *   2. Add the matrix points of each selected option (a blank cell is 0).
 *   3. Add up the points of every fired interaction, then apply them once.
 *   4. Raise anything below -100 to -100. There is no upper limit.
 */
(function (root) {
  'use strict';

  var START = 0;    // README 3.1
  var FLOOR = -100; // README F3; no upper limit

  function siteData() {
    var d = root.Sim && root.Sim.data;
    if (d && d.indicators && d.variables && d.matrix && d.interactions) return d;
    if (typeof module !== 'undefined') {
      return {
        indicators: require('./data/indicators.js'),
        variables: require('./data/variables.js'),
        matrix: require('./data/matrix.js'),
        interactions: require('./data/interactions.js'),
        applicants: require('./data/applicants.js'),
        screening: require('./data/screening.js')
      };
    }
    throw new Error('engine.js: load the js/data files first');
  }

  /* README D7: the first listed option of every variable. */
  function defaultSelection(data) {
    data = data || siteData();
    var sel = {};
    data.variables.forEach(function (v) { sel[v.id] = v.options[0].id; });
    return sel;
  }

  function checkSelection(selection, data) {
    data.variables.forEach(function (v) {
      var opt = selection[v.id];
      var ok = v.options.some(function (o) { return o.id === opt; });
      if (!ok) throw new Error('Unknown option for ' + v.id + ': ' + opt);
    });
  }

  function zeros(data) {
    var z = {};
    data.indicators.forEach(function (i) { z[i.id] = 0; });
    return z;
  }

  function interactionFires(x, selection) {
    return Object.keys(x.when).every(function (v) { return selection[v] === x.when[v]; });
  }

  /* Returns:
   *   scores            final score per indicator
   *   deltasByVariable  matrix points of each selected option, per indicator
   *   firedInteractions the interaction entries whose condition is met
   *   interactionTotals summed points of the fired interactions, per indicator
   *   raw               score before the -100 floor, per indicator
   */
  function computeIndicators(selection, data) {
    data = data || siteData();
    checkSelection(selection, data);

    var deltasByVariable = {};
    var raw = zeros(data);
    Object.keys(raw).forEach(function (id) { raw[id] = START; });

    data.variables.forEach(function (v) {
      var cells = (data.matrix[v.id] && data.matrix[v.id][selection[v.id]]) || {};
      var d = zeros(data);
      Object.keys(cells).forEach(function (id) {
        if (!(id in d)) throw new Error('matrix: unknown indicator ' + id);
        d[id] = cells[id];
        raw[id] += cells[id];
      });
      deltasByVariable[v.id] = d;
    });

    var fired = data.interactions.filter(function (x) { return interactionFires(x, selection); });
    var interactionTotals = zeros(data);
    fired.forEach(function (x) {
      Object.keys(x.points).forEach(function (id) {
        if (!(id in interactionTotals)) throw new Error('interaction ' + x.id + ': unknown indicator ' + id);
        interactionTotals[id] += x.points[id];
      });
    });

    var scores = {};
    Object.keys(raw).forEach(function (id) {
      raw[id] += interactionTotals[id];
      scores[id] = Math.max(FLOOR, raw[id]);
    });

    return {
      scores: scores,
      deltasByVariable: deltasByVariable,
      firedInteractions: fired,
      interactionTotals: interactionTotals,
      raw: raw
    };
  }

  /* Change per indicator from prev to next (each a scores object). */
  function diff(prev, next) {
    var out = {};
    Object.keys(next).forEach(function (id) {
      out[id] = next[id] - (prev && id in prev ? prev[id] : 0);
    });
    return out;
  }

  var Sim = (root.Sim = root.Sim || {});
  Sim.engine = {
    START: START,
    FLOOR: FLOOR,
    defaultSelection: defaultSelection,
    computeIndicators: computeIndicators,
    diff: diff
  };
  if (typeof module !== 'undefined') module.exports = Sim.engine;
})(typeof window !== 'undefined' ? window : globalThis);
