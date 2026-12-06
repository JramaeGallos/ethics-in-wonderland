/* The 8 decision variables (P2.2).
 *
 * Names, options (in order) and definitions: Screening Logic §I.
 * The first option of each variable is the simulator's default (README D7).
 * The definition is the variable's trade-off text. §I gives one per variable,
 * not one per option, so options carry no text of their own here.
 * hint: a one-line prompt shown under the variable name on the Simulator
 * (P4.3). The spec has no such text; these are site wording, written to say
 * what the decision is about without judging the options.
 */
(function (root) {
  'use strict';

  var variables = [
    {
      id: 'criteria',
      name: 'Screening criteria emphasis',
      hint: 'Which kind of evidence counts most',
      options: [
        { id: 'balanced', label: 'Balanced' },
        { id: 'qualification-heavy', label: 'Qualification-heavy' },
        { id: 'experience-heavy', label: 'Experience-heavy' },
        { id: 'competency-heavy', label: 'Competency-heavy' }
      ],
      definition:
        'Qualification-heavy is easier to verify but may favor paper credentials. Experience-heavy ' +
        'favors applicants with longer work histories and may disadvantage new graduates. ' +
        'Competency-heavy is closer to demonstrated teaching ability but can be harder to assess ' +
        'consistently and may require more computing.'
    },
    {
      id: 'strictness',
      name: 'Screening strictness',
      hint: 'How high the pass threshold is',
      options: [
        { id: 'lenient', label: 'Lenient' },
        { id: 'moderate', label: 'Moderate' },
        { id: 'strict', label: 'Strict' }
      ],
      definition:
        'Strict cut-offs may increase the proportion of applicants meeting the selected thresholds ' +
        'but can wrongly exclude capable applicants. Lenient screening is more inclusive but may ' +
        'send more borderline or weak applications to reviewers.'
    },
    {
      id: 'oversight',
      name: 'Human oversight',
      hint: 'Which applications a person reviews',
      options: [
        { id: 'fully-automated', label: 'Fully automated' },
        { id: 'review-flagged', label: 'Review flagged applications' },
        { id: 'review-all', label: 'Review all applications' }
      ],
      definition:
        'More review can catch errors and strengthen accountability, but slows processing and ' +
        'increases staff workload. Human reviewers may also introduce their own biases.'
    },
    {
      id: 'explanation',
      name: 'Explanation and appeal',
      hint: 'What applicants are told, and whether they can appeal',
      options: [
        { id: 'result-only', label: 'Result only' },
        { id: 'reasons-given', label: 'Reasons given' },
        { id: 'reasons-appeal', label: 'Reasons plus formal appeal' }
      ],
      definition:
        'More explanation and recourse improve transparency and allow applicants to understand or ' +
        'challenge a recommendation, but require staff time and may slow processing. Detailed ' +
        'criteria may also allow applicants to tailor submissions to the system.'
    },
    {
      id: 'accommodation',
      name: 'Assessment accommodation',
      hint: 'Whether the assessment format can adapt to an applicant’s needs',
      options: [
        { id: 'standardized', label: 'Standardized assessment only' },
        { id: 'accommodations', label: 'Reasonable accommodations on request' }
      ],
      definition:
        'Accommodations can improve access for applicants who need them, but may require sensitive ' +
        'information, additional coordination, time, and cost. Assessment comparability must be ' +
        'maintained through equivalent ways to demonstrate the same competency.'
    },
    {
      id: 'dataScope',
      name: 'Data collection scope',
      hint: 'How much applicant information the system collects',
      options: [
        { id: 'minimum', label: 'Minimum necessary information' },
        { id: 'extended', label: 'Extended applicant information' }
      ],
      definition:
        'Additional information may support verification and improve some assessments, but ' +
        'increases privacy and storage risks. Fields such as address, school attended, and ' +
        'employment gaps may act as proxies for socioeconomic status, region, or other protected ' +
        'or irrelevant characteristics.'
    },
    {
      id: 'biasAudit',
      name: 'Bias audit',
      hint: 'Whether and how often results are checked for unfair patterns',
      options: [
        { id: 'none', label: 'None' },
        { id: 'annual', label: 'Annual audit' },
        { id: 'continuous', label: 'Continuous monitoring' }
      ],
      definition:
        'Audits can identify unfair patterns and support accountability, but require staff, ' +
        'appropriate data, and computing resources. Continuous monitoring generally requires the ' +
        'greatest ongoing resources.'
    },
    {
      id: 'modelScale',
      name: 'AI model scale',
      hint: 'How large a model runs, and where',
      options: [
        { id: 'lightweight', label: 'Lightweight model (run locally)' },
        { id: 'large', label: 'Large model (cloud)' }
      ],
      definition:
        'A larger cloud model may process unstructured evidence such as essays or ' +
        'demonstration-teaching materials more effectively, but may consume more energy, involve ' +
        'third-party processing, and be harder to explain. A lightweight local model may be ' +
        'easier to control but may have more limited capabilities.'
    }
  ];

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.variables = variables;
  if (typeof module !== 'undefined') module.exports = variables;
})(typeof window !== 'undefined' ? window : globalThis);
