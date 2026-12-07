/* Calculation engine (P3.1, P3.3). Pure functions, no DOM access.
 *
 * Every model value comes from js/data/*.js. Each function takes an optional
 * `data` argument (same shape as Sim.data) so tests can pass fixture data;
 * without it, the site's own data is used.
 *
 * Indicator calculation rule (README 3.1–3.5, F4):
 *   1. Every indicator starts at 50.
 *   2. Add the matrix points of each selected option (a blank cell is 0).
 *   3. Add up the points of every fired interaction, then apply them once.
 *   4. Clamp to 0–100: below 0 shows 0, above 100 shows 100.
 */
(function (root) {
  'use strict';

  var START = 50; // README 3.1 (baseline, F4)
  var MIN = 0;     // README 3.2: scores are clamped to 0–100
  var MAX = 100;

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
   *   raw               score before clamping to 0–100, per indicator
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
      scores[id] = Math.min(MAX, Math.max(MIN, raw[id]));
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

  /* ---------------------------------------------------------------------
   * Screening (P3.3, P10.1). Screening Logic §IV and README §5, using the
   * rules written down in js/data/screening.js.
   * ------------------------------------------------------------------- */

  function isPending(v) {
    if (v && typeof v === 'object') {
      if (v.status === 'pending') return true;
      return Object.keys(v).some(function (k) { return isPending(v[k]); });
    }
    return false;
  }

  function pendingRefs(v, out) {
    if (v && typeof v === 'object') {
      if (v.status === 'pending') { out.push(v.ref); return out; }
      Object.keys(v).forEach(function (k) { pendingRefs(v[k], out); });
    }
    return out;
  }

  function refOrder(a, b) {
    var na = parseFloat(String(a).replace(/^\D+/, ''));
    var nb = parseFloat(String(b).replace(/^\D+/, ''));
    return na - nb || (a < b ? -1 : a > b ? 1 : 0);
  }

  /* The applicant's rating for one domain. A rating given as an object is
     keyed by the Assessment accommodation option (Applicant C's competency). */
  function rating(value, selection) {
    return value && typeof value === 'object' && !('status' in value) ? value[selection.accommodation] : value;
  }

  /* The values this applicant and selection read. If any of them is still
     pending, the result is pending (kept so a future undecided value is shown
     as "Pending" rather than guessed). */
  function neededValues(selection, applicant, sc) {
    return {
      passesLET: applicant.passesLET,
      scores: {
        qualification: rating(applicant.scores.qualification, selection),
        experience: rating(applicant.scores.experience, selection),
        competency: rating(applicant.scores.competency, selection)
      },
      weights: sc.weights[selection.criteria],
      flagRules: sc.flagRules,
      interactionOverrides: sc.interactionOverrides,
      accommodationOverride: sc.accommodationOverride
    };
  }

  function outcomeById(sc, id) {
    for (var i = 0; i < sc.outcomes.length; i++) if (sc.outcomes[i].id === id) return sc.outcomes[i];
    throw new Error('screening: no outcome ' + id);
  }

  /* Returns { status: 'pending', missing: ['README 5.1', …] } while any value
   * this path needs is undecided. Otherwise returns
   *   { status: 'ok', outcome, score, band, threshold, reasons, notices, steps }
   * outcome   the §IV.C entry (id, name, conditions, action)
   * band      'proceed' | 'review' | 'below'
   * reasons   [{ id, … }] why the outcome was reached
   *           ids: gate-failed, review-band, accommodation, flag, safeguard,
   *           above-threshold, below-band
   * Rules (README 5.2–5.9, F6): the weighted score sets the band. Human Review
   * comes from the review band, a flag, the accommodation override, or an
   * interaction override that would otherwise be Do Not Proceed. No Human
   * oversight option changes the recommendation (5.4, 5.5); Review all adds a
   * note.
   */
  function computeScreening(selection, applicantId, data) {
    data = data || siteData();
    checkSelection(selection, data);
    var sc = data.screening;
    var applicant = null;
    data.applicants.forEach(function (a) { if (a.id === applicantId) applicant = a; });
    if (!applicant) throw new Error('Unknown applicant: ' + applicantId);

    var fired = computeIndicators(selection, data).firedInteractions;
    var need = neededValues(selection, applicant, sc);
    var missing = pendingRefs(need, []).filter(function (r, i, all) { return all.indexOf(r) === i; });
    if (missing.length) return { status: 'pending', missing: missing.sort(refOrder) };

    var threshold = sc.thresholds[selection.strictness];
    var steps = {};
    var reasons = [];
    var notices = [];
    var oversightNote = sc.oversightNotes && sc.oversightNotes[selection.oversight];

    // Step 1: completeness and mandatory gate check (§IV.A).
    steps.gate = { passed: need.passesLET === true };
    if (!steps.gate.passed) {
      reasons.push({ id: 'gate-failed' });
      if (oversightNote) notices.push(oversightNote);
      return {
        status: 'ok', outcome: outcomeById(sc, 'not-proceed'), score: null, band: null,
        threshold: threshold, reasons: reasons, notices: notices, steps: steps
      };
    }

    // Step 2: criteria domain evaluation (§IV.A, §IV.D.a): weighted sum.
    var w = need.weights;
    var s = need.scores;
    var score = w.qualification * s.qualification + w.experience * s.experience + w.competency * s.competency;
    score = Math.round(score * 100) / 100;
    var band = score >= threshold.proceed ? 'proceed' : score >= threshold.reviewMin ? 'review' : 'below';
    steps.criteria = { score: score, band: band, ratings: s, weights: w };

    // Step 3: safeguard and interaction resolution (§IV.A, §IV.C, §IV.D.c).
    var review = [];
    if (band === 'review') review.push({ id: 'review-band' });
    if (applicant.requestsAccommodation && selection.accommodation === need.accommodationOverride.assessment) {
      review.push({ id: 'accommodation' });
    }
    need.flagRules.forEach(function (f) {
      if (f.applicants.indexOf(applicant.id) !== -1) review.push({ id: 'flag', flag: f.id, label: f.label });
    });
    var firedIds = fired.map(function (x) { return x.id; });
    var overrides = band === 'below' ? need.interactionOverrides.filter(function (o) {
      return firedIds.indexOf(o.interaction) !== -1 && o.applicants.indexOf(applicant.id) !== -1;
    }) : [];
    overrides.forEach(function (o) {
      review.push({ id: 'safeguard', interaction: o.interaction });
      if (o.notice) notices.push(o.notice);
    });
    steps.safeguards = { review: review };

    var outcomeId;
    if (review.length) {
      outcomeId = 'review';
      if (band === 'below') reasons.push({ id: 'below-band' });
      reasons = reasons.concat(review);
    } else if (band === 'proceed') {
      outcomeId = 'proceed';
      reasons.push({ id: 'above-threshold' });
    } else {
      outcomeId = 'not-proceed';
      reasons.push({ id: 'below-band' });
    }
    if (oversightNote) notices.push(oversightNote);

    return {
      status: 'ok', outcome: outcomeById(sc, outcomeId), score: score, band: band,
      threshold: threshold, reasons: reasons, notices: notices, steps: steps
    };
  }

  var Sim = (root.Sim = root.Sim || {});
  Sim.engine = {
    START: START,
    MIN: MIN,
    MAX: MAX,
    defaultSelection: defaultSelection,
    computeIndicators: computeIndicators,
    computeScreening: computeScreening,
    diff: diff,
    isPending: isPending
  };
  if (typeof module !== 'undefined') module.exports = Sim.engine;
})(typeof window !== 'undefined' ? window : globalThis);
