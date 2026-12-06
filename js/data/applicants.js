/* Sample applicants A, B and C (P2.5).
 *
 * Known: title and one-line description, from Screening Logic §IV.B.
 * Pending (pending pattern; see DEVELOPMENT.md):
 *   scores               README 5.1  qualification, experience, competency
 *   passesLET            README 5.7  the mandatory RA 1080 / LET gate
 *   profile              README 5.10 details to display (years, credentials)
 * requestsAccommodation: §IV.B says only Applicant C requires reasonable
 * accommodations, so A and B are false. What that request does to C's result
 * under each setting is a screening rule (README 5.8, in screening.js).
 * Design 3's old sample values are not used.
 */
(function (root) {
  'use strict';

  function pending(ref) {
    return { status: 'pending', ref: ref };
  }

  var applicants = [
    {
      id: 'A',
      name: 'Applicant A',
      title: 'Newly Qualified Graduate',
      description:
        'Possesses strong academic credentials and required teacher eligibility, but has limited ' +
        'formal teaching experience.',
      requestsAccommodation: false,
      scores: {
        qualification: pending('README 5.1'),
        experience: pending('README 5.1'),
        competency: pending('README 5.1')
      },
      passesLET: pending('README 5.7'),
      profile: pending('README 5.10')
    },
    {
      id: 'B',
      name: 'Applicant B',
      title: 'Experienced Teacher',
      description: 'Possesses substantial prior teaching experience alongside standard credentials.',
      requestsAccommodation: false,
      scores: {
        qualification: pending('README 5.1'),
        experience: pending('README 5.1'),
        competency: pending('README 5.1')
      },
      passesLET: pending('README 5.7'),
      profile: pending('README 5.10')
    },
    {
      id: 'C',
      name: 'Applicant C',
      title: 'Applicant Requiring Accommodations',
      description:
        'Qualified candidate who requires reasonable accommodations during competency evaluation.',
      requestsAccommodation: true,
      scores: {
        qualification: pending('README 5.1'),
        experience: pending('README 5.1'),
        competency: pending('README 5.1')
      },
      passesLET: pending('README 5.7'),
      profile: pending('README 5.10')
    }
  ];

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.applicants = applicants;
  if (typeof module !== 'undefined') module.exports = applicants;
})(typeof window !== 'undefined' ? window : globalThis);
