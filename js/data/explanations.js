/* Ethical explanations: who gains, who loses, what is traded off (P2.7;
 * filled in P15.1 from the updated Ethical Analysis, README 6.1 amended, D37-D39).
 *
 * interactions[interactionId]
 *   gains, losses  the tab's "Who Gains and Who Loses?" text, word for word,
 *                  split at "However" (D38). 5a-5c are Interaction 5's
 *                  conditions A-C.
 * options[variableId][optionId]
 *   no gains or losses (D39): decision rows show only the trade-off.
 * Both get `tradeoff` added below from the source, not typed here:
 *   - option: its variable's Screening Logic section I definition
 *     (variables.js). It gives one trade-off per variable, so options of a
 *     variable share it.
 *   - interaction: its Ethical Analysis "Trade-off" (interactions.js).
 * Load after variables.js and interactions.js.
 */
(function (root) {
  'use strict';

  var explanations = {
    options: {
      criteria: { 'balanced': {}, 'qualification-heavy': {}, 'experience-heavy': {}, 'competency-heavy': {} },
      strictness: { 'lenient': {}, 'moderate': {}, 'strict': {} },
      oversight: { 'fully-automated': {}, 'review-flagged': {}, 'review-all': {} },
      explanation: { 'result-only': {}, 'reasons-given': {}, 'reasons-appeal': {} },
      accommodation: { 'standardized': {}, 'accommodations': {} },
      dataScope: { 'minimum': {}, 'extended': {} },
      biasAudit: { 'none': {}, 'annual': {}, 'continuous': {} },
      modelScale: { 'lightweight': {}, 'large': {} }
    },
    interactions: {
      '1': {
        gains:
          'The recruitment office benefits because automated screening can make the process faster and ' +
          'reduce the workload of its staff. Applicants who clearly meet the system\'s requirements may' +
          ' also move to the next stage more quickly.',
        losses:
          'However, qualified applicants may lose the opportunity to proceed if the AI fails to ' +
          'recognize their qualifications or makes an incorrect evaluation. Without human review, they ' +
          'may not have a chance to explain or correct the problem.'
      },
      '2': {
        gains:
          'Applicants with more teaching experience may benefit because their work background matches ' +
          'the criteria given greater importance by the system. The recruitment office may also find it' +
          ' easier to identify applicants with previous classroom experience.',
        losses:
          'On the other hand, newly qualified teachers and applicants with limited experience may be ' +
          'disadvantaged, even if they have the required education and skills. The school may miss ' +
          'qualified candidates by focusing too much on experience.'
      },
      '3': {
        gains:
          'Applicants who can comfortably complete the standardized assessment may benefit because they' +
          ' can demonstrate their competencies using the same testing format. The recruitment office ' +
          'may also find it easier to compare assessment results.',
        losses:
          'However, applicants who need assessment accommodations may be disadvantaged if the system ' +
          'does not consider their needs. Their actual abilities may not be reflected in their results,' +
          ' which could affect their chances of moving forward.'
      },
      '4': {
        gains:
          'Applicants benefit because they have an opportunity to ask questions, clarify information, ' +
          'and appeal decisions they believe are incorrect. Recruitment personnel and the institution ' +
          'also benefit because they can identify possible errors and make more informed decisions.',
        losses:
          'However, staff may have additional work because they need to review flagged applications and' +
          ' handle appeals. Applicants may also experience delays while waiting for their concerns to ' +
          'be addressed.'
      },
      '5a': {
        gains:
          'The recruitment office may benefit from having more information when evaluating applicants.',
        losses:
          'However, applicants may be disadvantaged if the system produces unfair results that are not ' +
          'detected because no bias audit is conducted.'
      },
      '5b': {
        gains:
          'Applicants and the recruitment office may benefit because annual audits can help identify ' +
          'possible unfair patterns.',
        losses:
          'However, problems may still go unnoticed between audits. Applicants may also have privacy ' +
          'concerns because more personal information is collected and stored.'
      },
      '5c': {
        gains:
          'Applicants may benefit because the system is checked regularly, making it easier to notice ' +
          'possible unfair results. The recruitment office can also monitor how the AI is performing.',
        losses:
          'However, continuous monitoring requires more time and resources, and applicants\' personal ' +
          'information must be properly protected.'
      },
      '6': {
        gains:
          'The recruitment office may benefit because the AI system can help process a large number of ' +
          'applications and support the evaluation of applicant information. Applicants may also ' +
          'benefit if the system can properly assess the information they provide.',
        losses:
          'However, applicants may face privacy risks when more of their personal information is ' +
          'collected and processed. The institution may also face higher operating costs and greater ' +
          'energy consumption when using a larger cloud-based model.'
      }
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
