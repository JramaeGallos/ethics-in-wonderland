/* Scoring matrix (P2.3): the points each option adds to each indicator.
 *
 * Source: Scoring & Dashboard matrix, PDF pp. 15–16. Values are copied as given
 * (README 2.2–2.4). A cell the table leaves blank is left out here and counts
 * as 0 (README 2.1). A cell the table shows as "0" is written as 0.
 * Layout: matrix[variableId][optionId][indicatorId] = points.
 * Notes on how each weight was set are still to come (README P10.8 in
 * DEVELOPMENT.md); they are not part of this table.
 */
(function (root) {
  'use strict';

  var matrix = {
    criteria: {
      'balanced':            { fairness: 15 },
      'qualification-heavy': { fairness: -10, inclusivity: -5, dataPrivacy: -5 },
      'experience-heavy':    { fairness: -10, inclusivity: -5, dataPrivacy: -5 },
      'competency-heavy':    { fairness: 20, inclusivity: 10, dataPrivacy: -5 }
    },
    strictness: {
      'lenient':  { fairness: -15, inclusivity: 5, workerWellbeing: -5 },
      'moderate': { fairness: 0, inclusivity: 0, workerWellbeing: 0 },
      'strict':   { fairness: -5, inclusivity: -5, workerWellbeing: 15 }
    },
    oversight: {
      'fully-automated': { fairness: -5, accountability: -20, inclusivity: -5, sustainability: -5, workerWellbeing: 10 },
      'review-flagged':  { fairness: 5, accountability: 5, inclusivity: 5, sustainability: 0, workerWellbeing: -5 },
      'review-all':      { fairness: 5, accountability: 10, inclusivity: 15, sustainability: -15, workerWellbeing: -20 }
    },
    explanation: {
      'result-only':    { accountability: -15, transparency: -25, dataPrivacy: 0, workerWellbeing: 0 },
      'reasons-given':  { accountability: 5, transparency: 10, dataPrivacy: -10, workerWellbeing: -5 },
      'reasons-appeal': { accountability: 10, transparency: 10, dataPrivacy: -15, workerWellbeing: -20 }
    },
    accommodation: {
      'standardized':   { fairness: 20, inclusivity: -10, sustainability: 10, dataPrivacy: 0, workerWellbeing: 20 },
      'accommodations': { fairness: 10, inclusivity: 20, sustainability: -5, dataPrivacy: -20, workerWellbeing: -15 }
    },
    dataScope: {
      'minimum':  { dataPrivacy: 25, workerWellbeing: 0 },
      'extended': { dataPrivacy: -15, workerWellbeing: -5 }
    },
    biasAudit: {
      'none':       { fairness: -10, accountability: 0, sustainability: 0, workerWellbeing: 10 },
      'annual':     { fairness: 10, accountability: 15, sustainability: -10, workerWellbeing: -15 },
      'continuous': { fairness: 20, accountability: 20, sustainability: -25, workerWellbeing: -25 }
    },
    modelScale: {
      'lightweight': { sustainability: -5, workerWellbeing: 15 },
      'large':       { sustainability: -25, workerWellbeing: 25 }
    }
  };

  /* Notes for the rule explorer on How the Model Works (P5.3). Not yet
   * written (DEVELOPMENT.md P10.8). `defaults` applies to every cell; to fill
   * one cell, add e.g. byCell['strictness/strict/fairness'] = { weight: '…',
   * concepts: '…', assumption: '…' }. Kept as a non-enumerable property so
   * the engine and tests see only the variables. */
  var notes = {
    defaults: {
      weight: { status: 'pending', ref: 'how the weight was set (P10.8)' },
      concepts: { status: 'pending', ref: 'course concepts (P10.8)' },
      assumption: { status: 'pending', ref: 'rule-specific assumption (P10.8)' }
    },
    byCell: {}
  };
  Object.defineProperty(matrix, 'notes', { value: notes, enumerable: false });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.matrix = matrix;
  if (typeof module !== 'undefined') module.exports = matrix;
})(typeof window !== 'undefined' ? window : globalThis);
