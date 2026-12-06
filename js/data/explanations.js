/* Ethical explanations: who gains, who loses, what is traded off (P2.7).
 *
 * options[variableId][optionId] and interactions[interactionId] each hold
 *   gains, losses  pending (README 6.1: one per option and one per
 *                  interaction, written by Jramae). To fill one, replace P
 *                  with the text, e.g. gains: 'New graduates …'.
 *   tradeoff       added below from the source, not typed here:
 *                  - option: its variable's Screening Logic §I definition
 *                    (variables.js). §I gives one trade-off per variable, not
 *                    per option, so options of a variable share it.
 *                  - interaction: its Ethical Analysis "Trade-off"
 *                    (interactions.js).
 * Load after variables.js and interactions.js.
 */
(function (root) {
  'use strict';

  var P = { status: 'pending', ref: 'README 6.1' };

  var explanations = {
    options: {
      criteria: {
        'balanced': { gains: P, losses: P },
        'qualification-heavy': { gains: P, losses: P },
        'experience-heavy': { gains: P, losses: P },
        'competency-heavy': { gains: P, losses: P }
      },
      strictness: {
        'lenient': { gains: P, losses: P },
        'moderate': { gains: P, losses: P },
        'strict': { gains: P, losses: P }
      },
      oversight: {
        'fully-automated': { gains: P, losses: P },
        'review-flagged': { gains: P, losses: P },
        'review-all': { gains: P, losses: P }
      },
      explanation: {
        'result-only': { gains: P, losses: P },
        'reasons-given': { gains: P, losses: P },
        'reasons-appeal': { gains: P, losses: P }
      },
      accommodation: {
        'standardized': { gains: P, losses: P },
        'accommodations': { gains: P, losses: P }
      },
      dataScope: {
        'minimum': { gains: P, losses: P },
        'extended': { gains: P, losses: P }
      },
      biasAudit: {
        'none': { gains: P, losses: P },
        'annual': { gains: P, losses: P },
        'continuous': { gains: P, losses: P }
      },
      modelScale: {
        'lightweight': { gains: P, losses: P },
        'large': { gains: P, losses: P }
      }
    },
    interactions: {
      '1': { gains: P, losses: P },
      '2': { gains: P, losses: P },
      '3': { gains: P, losses: P },
      '4': { gains: P, losses: P },
      '5a': { gains: P, losses: P },
      '5b': { gains: P, losses: P },
      '5c': { gains: P, losses: P },
      '6': { gains: P, losses: P }
    }
  };

  // Attach the trade-off text from its source files.
  var data = root.Sim && root.Sim.data;
  var variables = data && data.variables;
  var interactions = data && data.interactions;
  if (typeof module !== 'undefined' && (!variables || !interactions)) {
    variables = require('./variables.js');
    interactions = require('./interactions.js');
  }
  if (!variables || !interactions) {
    throw new Error('explanations.js: load variables.js and interactions.js first');
  }
  variables.forEach(function (v) {
    v.options.forEach(function (o) {
      explanations.options[v.id][o.id].tradeoff = v.definition;
    });
  });
  interactions.forEach(function (x) {
    explanations.interactions[x.id].tradeoff = x.analysis.tradeoff;
  });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.explanations = explanations;
  if (typeof module !== 'undefined') module.exports = explanations;
})(typeof window !== 'undefined' ? window : globalThis);
