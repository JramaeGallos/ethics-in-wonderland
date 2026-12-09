/* Scoring matrix (P2.3): the points each option adds to each indicator.
 *
 * Source: Scoring & Dashboard matrix, PDF pp. 15–16. Values are copied as given
 * (README 2.2–2.4). A cell the table leaves blank is left out here and counts
 * as 0 (README 2.1). A cell the table shows as "0" is written as 0.
 * Layout: matrix[variableId][optionId][indicatorId] = points.
 * How the weights were set is a grouped note below (README D31, D50); it is
 * not part of this table. Course concepts are covered by the Ethical
 * frameworks section (D41).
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

  /* Notes for How the Model Works, grouped (README D31, D32, D41; P13.2, P17.1):
   *   weightMethod        how the matrix weights were set: { sections: [{ title,
   *                       intro?, items: [{ label, text }] }] } (D50). The
   *                       interaction weights are not explained separately (D50).
   *   assumptionByCell    a rule-specific assumption, only where the team has
   *                       one, e.g. assumptionByCell['strictness/strict/fairness']
   * Kept as a non-enumerable property so the engine and tests see only the variables. */
  var notes = {
    // README D50: the updated document's "How weights were set" (PDF pp. 3-4),
    // word for word; bullets split at the first ": "; minus-sign hyphens as "−".
    weightMethod: {
      sections: [
        {
          title: '1. Trade-Offs',
          intro:
            'Every decision forces a trade-off between ethical governance (Fairness, Accountability, ' +
            'Inclusivity, Transparency, Data Privacy) and operational/resource costs (Sustainability,' +
            ' Worker Well-being):',
          items: [
            {
              label: 'Ethical Rigor vs. Worker Well-being',
              text:
                'Choices that protect candidates such as Review all applications (−20), Reasons plus ' +
                'formal appeal (−20), and Continuous bias monitoring (−25) heavily penalize Worker Well-' +
                'being because they create intense manual review, and burnout for HR teams. Conversely, ' +
                'Full automation (+10) and Large cloud models (+25) score positively for reducing ' +
                'repetitive human labor.'
            },
            {
              label: 'Inclusivity vs. Data Privacy',
              text:
                'Providing Reasonable accommodations on request boosts Inclusivity (+20) but deducts −20 ' +
                'from Data Privacy, reflecting the reality that applicants must disclose sensitive health' +
                ' or personal information to claim accommodations.'
            },
            {
              label: 'Fairness vs. Sustainability',
              text:
                'Continuous bias monitoring earns maximum points in Fairness (+20) and Accountability ' +
                '(+20) but incurs a −25 penalty in Sustainability due to the continuous compute power and' +
                ' energy required.'
            }
          ]
        },
        {
          title: '2. Separating Competing Ethical Definitions',
          items: [
            {
              label: 'Equality vs. Equity',
              text:
                'Standardized assessment only scores higher on Fairness (+20, treating every candidate ' +
                'identically) than Reasonable accommodations (+10), while Accommodations scores much ' +
                'higher on Inclusivity (+20 vs. −10).'
            },
            {
              label: 'Merit vs. Access',
              text:
                'Competency-heavy evaluation is rewarded in Fairness (+20) and Inclusivity (+10), whereas' +
                ' Qualification-heavy and Experience-heavy criteria are penalized (−10 Fairness, −5 ' +
                'Inclusivity) on the premise that rigid degree and tenure requirements perpetuate ' +
                'systemic barriers.'
            }
          ]
        },
        {
          title: '3. Standardized Magnitude Scaling (−25 to +25)',
          intro:
            'Using clean multiples of 5 creates an intuitive, proportional scale for impact severity:',
          items: [
            {
              label: '0 (Anchor/Baseline)',
              text:
                'Neutral choices like Moderate screening strictness serve as the baseline against which ' +
                'stricter or more lenient choices are measured.'
            },
            {
              label: '±5 to ±10 (Secondary/Moderate Effects)',
              text:
                'Indirect or mild consequences (e.g., −5 Data Privacy when collecting extra credentials ' +
                'for qualification-heavy screening).'
            },
            {
              label: '±15 to ±25 (Primary/Structural Impacts)',
              text:
                'Direct, high-stakes consequences (e.g., −25 Transparency for giving Result only; +25 ' +
                'Data Privacy for collecting Minimum necessary information).'
            }
          ]
        }
      ]
    },
    assumptionByCell: {}
  };
  Object.defineProperty(matrix, 'notes', { value: notes, enumerable: false });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.matrix = matrix;
  if (typeof module !== 'undefined') module.exports = matrix;
})(typeof window !== 'undefined' ? window : globalThis);
