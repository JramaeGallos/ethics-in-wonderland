/* Scoring matrix (P2.3): the points each option adds to each indicator.
 *
 * Source: Scoring & Dashboard matrix, PDF pp. 15–16. Values are copied as given
 * (README 2.2–2.4). A cell the table leaves blank is left out here and counts
 * as 0 (README 2.1). A cell the table shows as "0" is written as 0.
 * Layout: matrix[variableId][optionId][indicatorId] = points.
 * How the weights were set and the course concepts are grouped notes below
 * (README D31), still to be written (P10.8); they are not part of this table.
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

  /* Notes for How the Model Works, grouped (README D31, D32; P13.2):
   *   weightMethod        one explanation of how the matrix weights were set
   *   conceptsByVariable  the course concepts each decision variable applies
   *   assumptionByCell    a rule-specific assumption, only where the team has
   *                       one, e.g. assumptionByCell['strictness/strict/fairness']
   * Pending until the team writes them (DEVELOPMENT.md P10.8). Kept as a
   * non-enumerable property so the engine and tests see only the variables. */
  function pendingNote(ref) { return { status: 'pending', ref: ref }; }
  var notes = {
    weightMethod: pendingNote('how the weights were set (P10.8)'),
    conceptsByVariable: {},
    assumptionByCell: {}
  };
  Object.keys(matrix).forEach(function (v) {
    notes.conceptsByVariable[v] = pendingNote('course concepts (P10.8)');
  });
  Object.defineProperty(matrix, 'notes', { value: notes, enumerable: false });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.matrix = matrix;
  if (typeof module !== 'undefined') module.exports = matrix;
})(typeof window !== 'undefined' ? window : globalThis);
