/* Screening outcome rules (P2.6, shapes for P3.3). Source: Screening Logic §IV.
 *
 * Known:
 *   intro, steps   §IV.A evaluation steps
 *   thresholds     §IV.C, per strictness option. A score at or above
 *                  `proceed` proceeds; from `reviewMin` to `proceed - 1` is the
 *                  review band; below `reviewMin` does not proceed.
 *   outcomes       §IV.C conditions and system actions
 *   profileNotes   §IV.D profile-specific outcome logic
 *   reviewBandNotices  §IV.D: in the review band, A's result discloses that
 *                  experience weighting drove the lower score.
 *
 * Pending (pending pattern; see DEVELOPMENT.md). When an answer arrives,
 * replace pending(...) with a value of the shape shown. These shapes are how
 * js/engine.js reads the answers; if an answer doesn't fit, change the shape
 * here and in computeScreening together.
 *   weights[criteriaOption]  README 5.2  { qualification, experience, competency }
 *        non-negative numbers. Screening score = sum(weight x score) / sum(weight).
 *   safeguardInteractions   README 5.3  array of interaction ids ('1', '5a', …)
 *        that force Human Review when they fire; [] for none.
 *   fullyAutomatedBand      README 5.4  'review' or 'not-proceed': the outcome
 *        for a review-band score under Fully automated.
 *   reviewAll               README 5.5  { everyResultToReview: true/false }
 *   reviewFlagged           README 5.5  { flags: [flag, …] } extra flags that
 *        count only under Review flagged applications (same shape as flagRules).
 *   flagRules               README 5.6  array of { id, label, applicants: ['A', …] }
 *        flags that send those applicants to Human Review; [] for none.
 *   accommodationUnderStandardized  README 5.8  { forcesReview: true/false,
 *        penalty: points taken off the screening score (0 for none) }
 *   reviewBandNoticeUnderResultOnly README 5.9  true/false
 * Applicant scores and the LET gate are in applicants.js (README 5.1, 5.7).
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

    // Text for each reason id computeScreening returns, using the §IV.C
    // condition wording. 'flag' uses the flag's own label.
    reasonText: {
      'gate-failed': 'Fails a confirmed mandatory legal requirement',
      'above-threshold': 'Scores at or above the configured proceed threshold',
      'review-band': 'Applicant falls within the review band',
      'review-band-no-reviewer': 'Applicant falls within the review band, and no reviewer is configured (Fully automated)',
      'below-band': 'Applicant falls below the review band after full assessment',
      'accommodation': 'An accommodation request is raised',
      'safeguard': 'An interaction safeguard requires human intervention',
      'review-all': 'Review all applications is selected'
    },

    reviewBandNotices: {
      A: 'Experience weighting drove the lower score.'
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
    flagRules: pending('README 5.6'),
    accommodationUnderStandardized: pending('README 5.8'),
    reviewBandNoticeUnderResultOnly: pending('README 5.9')
  };

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.screening = screening;
  if (typeof module !== 'undefined') module.exports = screening;
})(typeof window !== 'undefined' ? window : globalThis);
