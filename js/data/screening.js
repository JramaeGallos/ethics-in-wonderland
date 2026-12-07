/* Screening outcome rules (P2.6, filled in P10.1). Source: Screening Logic §IV
 * (updated tab, 2026-12-07) and the README §5 decisions.
 *
 *   intro, steps   §IV.A evaluation steps
 *   thresholds     §IV.C / §IV.D.b, per strictness option. A score at or above
 *                  `proceed` proceeds; from `reviewMin` up to just below
 *                  `proceed` is the review band; below `reviewMin` does not proceed.
 *   outcomes       §IV.C conditions and system actions
 *   weights        §IV.D.a, per criteria emphasis option (README 5.2).
 *                  Screening score = weighted sum of the applicant's ratings,
 *                  kept to two decimals.
 *   interactionOverrides  README 5.3: an active interaction that turns a Do Not
 *                  Proceed result into Human Review for the listed applicants.
 *                  Only Interaction 2, only Applicant A (§IV.D.c). Its notice is
 *                  shown under every Explanation setting (README 5.9).
 *   accommodationOverride README 5.8 / F6: an applicant who requests an
 *                  accommodation goes to Human Review whenever Assessment is the
 *                  listed option, under every criteria emphasis. Under
 *                  Reasonable accommodations the applicant is scored normally.
 *   flagRules      README 5.6: no data-quality, model-confidence or evidence flag
 *                  triggers for the sample applicants ([]). Shape if one is
 *                  added: { id, label, applicants: ['A', …] }.
 *   oversight      README 5.4 / 5.5: no setting changes the recommendation.
 *                  Fully automated still gives Human Review (safeguards stay on);
 *                  Review flagged sends the same cases (band or override) to a
 *                  reviewer; Review all keeps the recommendation and adds a note.
 *   profileNotes   §IV.D.c worked examples, summarised.
 *   examples       §IV.D.c worked examples and summary table, with the score and
 *                  outcome the tab gives. The How the Model Works page recomputes
 *                  them live, and tests/screening.test.js checks they match.
 *                  (Summary row 1 is labelled Experience-heavy + Strict in the
 *                  tab; its 67.25 is Balanced + Moderate, README F5.)
 */
(function (root) {
  'use strict';

  var screening = {
    intro:
      'The hypothetical AI screening system evaluates applicant profiles for Department of Education ' +
      '(DepEd) Teacher I positions. The system functions strictly as a decision-support tool to ' +
      'recommend operational next steps; it does not issue final appointment decisions.',

    steps: [
      {
        id: 'gate',
        name: 'Completeness & Mandatory Gate Check',
        text:
          'Verifies that mandatory eligibility requirements (e.g., RA 1080 Teacher Eligibility/LET) ' +
          'are met and documents are readable.'
      },
      {
        id: 'criteria',
        name: 'Criteria Domain Evaluation',
        text:
          'Evaluates applicant evidence against the configured Criteria Emphasis (Balanced, ' +
          'Qualification-heavy, Experience-heavy, or Competency-heavy) and Strictness Thresholds.'
      },
      {
        id: 'safeguards',
        name: 'Safeguard & Interaction Resolution',
        text:
          'Checks for accommodations, appeals, data-quality flags, or triggered variable interactions ' +
          'before outputting a recommendation.'
      }
    ],

    thresholds: {
      lenient: { proceed: 60, reviewMin: 50 },
      moderate: { proceed: 70, reviewMin: 60 },
      strict: { proceed: 80, reviewMin: 70 }
    },

    outcomes: [
      {
        id: 'proceed',
        name: 'Proceed',
        conditions:
          'Applicant meets mandatory eligibility, has complete verifiable evidence, and scores at or ' +
          'above the configured proceed threshold without unresolved material flags',
        action:
          'Advance application to the next evaluation stage. Display outcome and explanations based ' +
          'on transparency settings'
      },
      {
        id: 'review',
        name: 'Human Review',
        conditions:
          'Applicant falls within the review band; evidence is incomplete or unreadable; an ' +
          'accommodation request is raised; a model confidence flag is triggered; or an interaction ' +
          'safeguard requires human intervention',
        action:
          'Route application to an authorized HR reviewer with the specific referral reason. ' +
          'Prevent automatic rejection'
      },
      {
        id: 'not-proceed',
        name: 'Do Not Proceed',
        conditions:
          'Applicant falls below the review band after full assessment, or fails a confirmed ' +
          'mandatory legal requirement',
        action:
          'Recommend non-advancement. Provide criterion-based reasons and maintain an ' +
          'error-correction/appeal pathway if configured.'
      }
    ],

    profileNotes: {
      A:
        'Ratings: Qualifications 90, Experience 20, Competencies 85. Under Balanced the score is 67.25, ' +
        'which falls in the Moderate review band, so the application goes to Human Review. Under ' +
        'Experience-heavy + Strict the score drops to 53.75, below the Strict review cut-off. ' +
        'Interaction 2 then overrides the automatic rejection and routes A to Human Review, with an ' +
        'explicit disclosure that experience weighting caused the score drop.',
      B:
        'Ratings: Qualifications 80, Experience 90, Competencies 80. Under Balanced the score is 83, ' +
        'and under Experience-heavy it is 85; both proceed even under Strict (80 or above).',
      C:
        'Ratings: Qualifications 85, Experience 70. Competencies are 30 under Standardized assessment ' +
        'only (the format barrier hides ability) and 85 with an accommodated, equivalent assessment. ' +
        'Under Competency-heavy + Standardized the score is 53.75, but the accommodation flag forces ' +
        'Human Review to prevent unfair non-advancement. Under Competency-heavy with accommodations ' +
        'the score is 81.25, which proceeds under Moderate or Strict.'
    },

    // Text for each reason id computeScreening returns, using the §IV.C
    // condition wording. 'flag' uses the flag's own label.
    reasonText: {
      'gate-failed': 'Fails a confirmed mandatory legal requirement',
      'above-threshold': 'Scores at or above the configured proceed threshold',
      'review-band': 'Applicant falls within the review band',
      'below-band': 'Applicant falls below the review band after full assessment',
      'accommodation': 'An accommodation request is raised, and Standardized assessment only gives no accessible format',
      'safeguard': 'An interaction safeguard requires human intervention'
    },

    weights: {
      'balanced': { qualification: 0.35, experience: 0.30, competency: 0.35 },
      'qualification-heavy': { qualification: 0.50, experience: 0.25, competency: 0.25 },
      'experience-heavy': { qualification: 0.25, experience: 0.50, competency: 0.25 },
      'competency-heavy': { qualification: 0.25, experience: 0.25, competency: 0.50 }
    },

    interactionOverrides: [
      {
        interaction: '2',
        applicants: ['A'],
        notice: 'Experience weighting caused the score drop.'
      }
    ],

    accommodationOverride: { assessment: 'standardized' },

    flagRules: [],

    oversightNotes: {
      'review-all': 'Review all applications: a person reviews every application before the result is final.'
    },

    examples: [
      { applicant: 'A', settings: { criteria: 'balanced', strictness: 'moderate' }, score: 67.25, outcome: 'review' },
      { applicant: 'A', settings: { criteria: 'experience-heavy', strictness: 'strict' }, score: 53.75, outcome: 'review' },
      { applicant: 'B', settings: { criteria: 'balanced', strictness: 'strict' }, score: 83, outcome: 'proceed' },
      { applicant: 'B', settings: { criteria: 'experience-heavy', strictness: 'strict' }, score: 85, outcome: 'proceed' },
      { applicant: 'C', settings: { criteria: 'competency-heavy', strictness: 'moderate', accommodation: 'standardized' }, score: 53.75, outcome: 'review' },
      { applicant: 'C', settings: { criteria: 'competency-heavy', strictness: 'moderate', accommodation: 'accommodations' }, score: 81.25, outcome: 'proceed' },
      { applicant: 'C', settings: { criteria: 'competency-heavy', strictness: 'strict', accommodation: 'accommodations' }, score: 81.25, outcome: 'proceed' }
    ]
  };

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.screening = screening;
  if (typeof module !== 'undefined') module.exports = screening;
})(typeof window !== 'undefined' ? window : globalThis);
