/* The 7 consequence indicators (P2.1).
 *
 * Order and short names: Scoring & Dashboard matrix header (README 1.1).
 * fullName and definition ("what a high score means"): Proposal tab §4
 * (README 1.2), except Worker Well-being, whose definition is new (README F2).
 * The Proposal's 7th indicator, "Selection Quality & Efficiency", is not used.
 */
(function (root) {
  'use strict';

  var indicators = [
    {
      id: 'fairness',
      name: 'Fairness',
      fullName: 'Fairness & Equity',
      definition:
        'Equally capable applicants have an equal chance, whatever their background ' +
        '(for example new graduates or rural applicants).'
    },
    {
      id: 'accountability',
      name: 'Accountability',
      fullName: 'Accountability & Oversight',
      definition: 'Errors are caught, someone is answerable, and applicants can challenge results.'
    },
    {
      id: 'inclusivity',
      name: 'Inclusivity',
      fullName: 'Inclusivity & Accessibility',
      definition: 'Applicants with different needs can take part and show their abilities.'
    },
    {
      id: 'transparency',
      name: 'Transparency',
      fullName: 'Transparency & Explainability',
      definition: 'Applicants and staff can understand why a result was given.'
    },
    {
      id: 'sustainability',
      name: 'Sustainability',
      fullName: 'Environmental Sustainability',
      definition: 'The system has a low energy and storage footprint.'
    },
    {
      id: 'dataPrivacy',
      name: 'Data Privacy',
      fullName: 'Data Privacy & Protection',
      definition: 'Applicant data is limited, protected, and used only for its purpose.'
    },
    {
      id: 'workerWellbeing',
      name: 'Worker Well-being',
      fullName: 'Worker Well-being',
      definition:
        'HR staff, reviewers and selection boards have a manageable workload. A high score means ' +
        'less manual review, appeal handling, auditing and accommodation coordination for each ' +
        'application, so staff aren\'t overloaded and applications are processed on time.'
    }
  ];

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.indicators = indicators;
  if (typeof module !== 'undefined') module.exports = indicators;
})(typeof window !== 'undefined' ? window : globalThis);
