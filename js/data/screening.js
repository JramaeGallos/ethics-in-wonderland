/* Screening outcome rules (P2.6). Source: Screening Logic §IV.
 *
 * Known:
 *   intro, steps   §IV.A evaluation steps
 *   thresholds     §IV.C, per strictness option. A score at or above
 *                  `proceed` proceeds; from `reviewMin` to `proceed - 1` is the
 *                  review band; below `reviewMin` does not proceed.
 *   outcomes       §IV.C conditions and system actions
 *   profileNotes   §IV.D profile-specific outcome logic
 * Pending (pending pattern; see DEVELOPMENT.md):
 *   weights               README 5.2  how each criteria emphasis weights the scores
 *   safeguardInteractions README 5.3  which interactions force Human Review
 *   fullyAutomatedBand    README 5.4  review band with no reviewer
 *   reviewAll, reviewFlagged, flaggedMeans  README 5.5
 *   flagRules             README 5.6  model confidence, data quality, material
 *                                     flags, incomplete or unreadable evidence
 *   applicantC.standardized  README 5.8
 *   applicantA.resultOnlyNotice  README 5.9
 */
(function (root) {
  'use strict';

  function pending(ref) {
    return { status: 'pending', ref: ref };
  }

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
        'If Applicant A\'s score drops into the review band (70–79 under Strict), the system routes ' +
        'the application to HUMAN REVIEW rather than issuing an immediate rejection, disclosing that ' +
        'experience weighting drove the lower score',
      B:
        'Benefits under Experience-heavy or Balanced weighting. If mandatory credentials are complete ' +
        'and score exceeds the threshold, the system recommends PROCEED.',
      C:
        'An accommodation request automatically overrides automated cut-offs and forces a ' +
        'recommendation of HUMAN REVIEW to schedule an equivalent accessible evaluation method ' +
        'without penalizing the applicant.'
    },

    // Pending rules
    weights: {
      'balanced': pending('README 5.2'),
      'qualification-heavy': pending('README 5.2'),
      'experience-heavy': pending('README 5.2'),
      'competency-heavy': pending('README 5.2')
    },
    safeguardInteractions: pending('README 5.3'),
    fullyAutomatedBand: pending('README 5.4'),
    reviewAll: pending('README 5.5'),
    reviewFlagged: pending('README 5.5'),
    flaggedMeans: pending('README 5.5'),
    flagRules: pending('README 5.6'),
    applicantC: {
      standardized: pending('README 5.8')
    },
    applicantA: {
      resultOnlyNotice: pending('README 5.9')
    }
  };

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.screening = screening;
  if (typeof module !== 'undefined') module.exports = screening;
})(typeof window !== 'undefined' ? window : globalThis);
