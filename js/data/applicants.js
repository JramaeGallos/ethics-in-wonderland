/* Sample applicants A, B and C (P2.5, filled in P10.1 / P10.2).
 *
 * Sources:
 *   title, description   Screening Logic §IV.B
 *   scores               Screening Logic §IV.D.c "Raw Evidence Ratings", out of
 *                        100 (README 5.1). Applicant C's competency depends on the
 *                        Assessment accommodation option: 30 under Standardized
 *                        assessment only (a format barrier hides ability), 85
 *                        under Reasonable accommodations on request. A rating
 *                        given as an object is keyed by that option's id.
 *   passesLET            README 5.7: all three pass the RA 1080 / LET gate.
 *   requestsAccommodation  §IV.B: only Applicant C. What the request does to
 *                        C's result is a screening rule (screening.js, README
 *                        5.8 and F6).
 * The profile shown in the simulator (README 5.10) is the description plus these
 * ratings; the source gives no years of experience, so none are listed.
 */
(function (root) {
  'use strict';

  var applicants = [
    {
      id: 'A',
      name: 'Applicant A',
      title: 'Newly Qualified Graduate',
      description:
        'Possesses strong academic credentials and required teacher eligibility, but has limited ' +
        'formal teaching experience.',
      requestsAccommodation: false,
      scores: { qualification: 90, experience: 20, competency: 85 },
      passesLET: true
    },
    {
      id: 'B',
      name: 'Applicant B',
      title: 'Experienced Teacher',
      description: 'Possesses substantial prior teaching experience alongside standard credentials.',
      requestsAccommodation: false,
      scores: { qualification: 80, experience: 90, competency: 80 },
      passesLET: true
    },
    {
      id: 'C',
      name: 'Applicant C',
      title: 'Applicant Requiring Accommodations',
      description:
        'Qualified candidate who requires reasonable accommodations during competency evaluation.',
      requestsAccommodation: true,
      scores: {
        qualification: 85,
        experience: 70,
        competency: { standardized: 30, accommodations: 85 }
      },
      passesLET: true
    }
  ];

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.applicants = applicants;
  if (typeof module !== 'undefined') module.exports = applicants;
})(typeof window !== 'undefined' ? window : globalThis);
