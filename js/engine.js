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

  /* ---------------------------------------------------------------------
   * Screening (P3.3). Screening Logic §IV, using the answer shapes written
   * down in js/data/screening.js.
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

  /* The values this applicant and selection need, keyed by name. Only values
     the path actually reads are listed, so an answer that doesn't matter for
     this setting never blocks the result. */
  function neededValues(selection, applicant, sc, fired) {
    var need = {
      passesLET: applicant.passesLET,
      scores: applicant.scores,
      weights: sc.weights[selection.criteria],
      flagRules: sc.flagRules
    };
    if (fired.length) need.safeguardInteractions = sc.safeguardInteractions;
    if (selection.oversight === 'fully-automated') need.fullyAutomatedBand = sc.fullyAutomatedBand;
    if (selection.oversight === 'review-all') need.reviewAll = sc.reviewAll;
    if (selection.oversight === 'review-flagged') need.reviewFlagged = sc.reviewFlagged;
    if (applicant.requestsAccommodation && selection.accommodation === 'standardized') {
      need.accommodationUnderStandardized = sc.accommodationUnderStandardized;
    }
    if (sc.reviewBandNotices && sc.reviewBandNotices[applicant.id] && selection.explanation === 'result-only') {
      need.reviewBandNoticeUnderResultOnly = sc.reviewBandNoticeUnderResultOnly;
    }
    return need;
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
   *           review-all, above-threshold, below-band, review-band-no-reviewer
   */
  function computeScreening(selection, applicantId, data) {
    data = data || siteData();
    checkSelection(selection, data);
    var sc = data.screening;
    var applicant = null;
    data.applicants.forEach(function (a) { if (a.id === applicantId) applicant = a; });
    if (!applicant) throw new Error('Unknown applicant: ' + applicantId);

    var fired = computeIndicators(selection, data).firedInteractions;
    var need = neededValues(selection, applicant, sc, fired);
    var missing = pendingRefs(need, []).filter(function (r, i, all) { return all.indexOf(r) === i; });
    if (missing.length) return { status: 'pending', missing: missing.sort(refOrder) };

    var threshold = sc.thresholds[selection.strictness];
    var steps = {};
    var reasons = [];
    var notices = [];

    // Step 1: completeness and mandatory gate check (§IV.A).
    steps.gate = { passed: need.passesLET === true };
    if (!steps.gate.passed) {
      reasons.push({ id: 'gate-failed' });
      return {
        status: 'ok', outcome: outcomeById(sc, 'not-proceed'), score: null, band: null,
        threshold: threshold, reasons: reasons, notices: notices, steps: steps
      };
    }

    // Step 2: criteria domain evaluation (§IV.A): weighted score vs thresholds.
    var w = need.weights;
    var s = need.scores;
    var totalW = w.qualification + w.experience + w.competency;
    if (!(totalW > 0)) throw new Error('screening: weights for ' + selection.criteria + ' add up to 0');
    var score = (w.qualification * s.qualification + w.experience * s.experience + w.competency * s.competency) / totalW;
    var acc = need.accommodationUnderStandardized;
    if (acc && acc.penalty) score -= acc.penalty;
    score = Math.round(score * 10) / 10;
    var band = score >= threshold.proceed ? 'proceed' : score >= threshold.reviewMin ? 'review' : 'below';
    steps.criteria = { score: score, band: band };

    // Step 3: safeguard and interaction resolution (§IV.A, §IV.C, §IV.D).
    var review = [];
    if (band === 'review') {
      if (selection.oversight === 'fully-automated' && need.fullyAutomatedBand === 'not-proceed') {
        reasons.push({ id: 'review-band-no-reviewer' });
      } else {
        review.push({ id: 'review-band' });
      }
    }
    if (applicant.requestsAccommodation) {
      var forces = selection.accommodation === 'standardized' ? acc.forcesReview : true;
      if (forces) review.push({ id: 'accommodation' });
    }
    var flags = need.flagRules.concat(
      selection.oversight === 'review-flagged' ? need.reviewFlagged.flags : []
    );
    flags.forEach(function (f) {
      if (f.applicants.indexOf(applicant.id) !== -1) review.push({ id: 'flag', flag: f.id, label: f.label });
    });
    if (fired.length) {
      fired.forEach(function (x) {
        if (need.safeguardInteractions.indexOf(x.id) !== -1) review.push({ id: 'safeguard', interaction: x.id });
      });
    }
    if (selection.oversight === 'review-all' && need.reviewAll.everyResultToReview) {
      review.push({ id: 'review-all' });
    }
    steps.safeguards = { review: review };

    var outcomeId;
    if (review.length) {
      outcomeId = 'review';
      reasons = reasons.concat(review);
    } else if (band === 'proceed') {
      outcomeId = 'proceed';
      reasons.push({ id: 'above-threshold' });
    } else {
      outcomeId = 'not-proceed';
      if (band === 'below') reasons.push({ id: 'below-band' });
    }

    var notice = sc.reviewBandNotices && sc.reviewBandNotices[applicant.id];
    var inBandReview = review.some(function (r) { return r.id === 'review-band'; });
    if (notice && inBandReview &&
        (selection.explanation !== 'result-only' || need.reviewBandNoticeUnderResultOnly === true)) {
      notices.push(notice);
    }

    return {
      status: 'ok', outcome: outcomeById(sc, outcomeId), score: score, band: band,
      threshold: threshold, reasons: reasons, notices: notices, steps: steps
    };
  }

  var Sim = (root.Sim = root.Sim || {});
  Sim.engine = {
    START: START,
    FLOOR: FLOOR,
    defaultSelection: defaultSelection,
    computeIndicators: computeIndicators,
    computeScreening: computeScreening,
    diff: diff,
    isPending: isPending
  };
  if (typeof module !== 'undefined') module.exports = Sim.engine;
})(typeof window !== 'undefined' ? window : globalThis);
