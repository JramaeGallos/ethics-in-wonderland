/* Variable interactions 1, 2, 3, 4, 5a, 5b, 5c and 6 (P2.4).
 *
 * Fields and where each comes from:
 *   when       the exact options that fire it (Scoring & Dashboard condition)
 *   condition  Scoring & Dashboard "Condition (IF)"
 *   points     Scoring & Dashboard "Adjustment (THEN)"; "-10%" means minus
 *              10 points (README 3.3). Interaction 3 uses Fairness (README 4.1).
 *   pair       Screening Logic §II "Variable pair"
 *   rule       Screening Logic §II "Rule (IF, THEN)"
 *   because    Screening Logic §II "Reasoning (BECAUSE)"
 *   note       Screening Logic §III implementation note
 *   analysis   Ethical Analysis: condition, analysis paragraphs,
 *              "Why this matters" paragraphs and "Trade-off"
 *   evidence   Proposal tab §5 "Evidence to verify". Interaction 4 has none:
 *              the Proposal's row 4 describes a different rule (README,
 *              "Removed: settled by the three tabs").
 *   sourceNote where the source text disagrees with the decision log
 * 5a, 5b and 5c share §II row 5, §III note 5 and the shared Ethical Analysis
 * "Why this matters" and "Trade-off"; each has its own condition analysis.
 * The weight rationale, course concepts and rule-specific assumption for each
 * entry are still to come (DEVELOPMENT.md P10.8).
 */
(function (root) {
  'use strict';

  var shared5 = {
    pair: 'Data collection scope × Bias audit',
    because:
      'Additional fields can act as proxies for income, region, or other irrelevant characteristics. ' +
      'Auditing can help detect proxy effects, but collecting and processing more data increases ' +
      'privacy exposure.',
    note:
      'Extended data + no audit triggers the larger fairness risk. Extended data + annual or continuous ' +
      'audit triggers the reduced fairness-risk branch and the additional privacy penalty. The audit ' +
      'does not eliminate privacy risk or guarantee that bias has been removed.',
    ruleWithAudit:
      'IF extended data is used AND an audit is active, make the additional fairness penalty smaller ' +
      'or remove the interaction penalty according to the simulator\'s defined weights, but apply an ' +
      'additional negative adjustment to Data Privacy & Protection.',
    whyItMatters: [
      'Collecting additional information may help in evaluating applicants, but it can also increase ' +
        'the risk of unfair treatment and privacy concerns. Regular audits and monitoring help the ' +
        'organization check whether the system is producing fair results.',
      'Under Republic Act No. 10173, or the Data Privacy Act of 2012, organizations must follow the ' +
        'principles of transparency, legitimate purpose, and proportionality when processing personal ' +
        'information.'
    ],
    tradeoff:
      'Additional applicant information may help with evaluation, while audits can help identify ' +
      'possible bias. However, collecting and monitoring more information also increases the ' +
      'organization\'s responsibility to protect applicant privacy.',
    evidence:
      'Proxy discrimination in algorithmic systems (Barocas & Selbst, 2016); RA 10173 proportionality ' +
      'and data minimization principles.'
  };

  var interactions = [
    {
      id: '1',
      label: 'Interaction 1',
      pair: 'Screening strictness × Human oversight',
      when: { strictness: 'strict', oversight: 'fully-automated' },
      condition: 'Strict screening AND Fully automated oversight',
      points: { fairness: -10, accountability: -15 },
      rule:
        'IF screening is Strict AND oversight is Fully automated, THEN apply an additional negative ' +
        'adjustment to the Fairness & Equity and Accountability & Oversight indicators.',
      because:
        'Strict thresholds can exclude capable applicants. Without a human check, errors in records, ' +
        'assessment interpretation, or model output may remain uncorrected.',
      note:
        'The additional penalty applies only to the combination Strict + Fully automated. If ' +
        'flagged-case review or review of all applications is selected, this particular interaction is ' +
        'not activated. This does not mean the other oversight configurations are free of bias; it ' +
        'means this specific combined risk is reduced.',
      analysis: {
        condition: 'Strict screening combined with fully automated oversight.',
        paragraphs: [
          'Strict screening helps ensure that applicants meet the required qualifications before moving ' +
            'to the next recruitment stage. However, when strict screening is combined with fully ' +
            'automated evaluation, qualified applicants may be rejected because of errors or ' +
            'limitations in the AI system.',
          'For example, the system might fail to recognize relevant information in an applicant\'s ' +
            'documents or incorrectly evaluate certain qualifications. If no human review is ' +
            'available, these errors may go unnoticed, leaving applicants with limited opportunities ' +
            'to have their applications reconsidered.',
          'This also creates an accountability issue because recruitment decisions become too ' +
            'dependent on the system instead of having responsible personnel review questionable ' +
            'results.'
        ],
        whyItMatters: [
          'Applicants should be evaluated fairly, and there should be someone responsible for checking ' +
            'decisions that may affect their employment opportunities. AI should assist recruitment ' +
            'personnel, not completely replace their judgment.'
        ],
        tradeoff:
          'Fully automated screening can save time and reduce administrative work. However, combining ' +
          'it with strict screening increases the risk of unfair rejection and reduces opportunities ' +
          'to correct mistakes.'
      },
      evidence:
        'Human oversight requirements (EU AI Act, Art. 14); effects of hard cut-offs in algorithmic ' +
        'hiring (Raghavan et al., 2020).'
    },
    {
      id: '2',
      label: 'Interaction 2',
      pair: 'Criteria emphasis × Screening strictness',
      when: { criteria: 'experience-heavy', strictness: 'strict' },
      condition: 'Experience-heavy emphasis AND Strict screening',
      points: { fairness: -10 },
      rule:
        'IF criteria emphasis is Experience-heavy AND screening is Strict, THEN apply an additional ' +
        'negative adjustment to Fairness & Equity.',
      because:
        'A strict experience threshold may favor applicants who have had more opportunities to ' +
        'accumulate experience and disadvantage otherwise capable new graduates or career shifters.',
      note:
        'The additional fairness penalty applies only to Experience-heavy + Strict. It should be ' +
        'explained in relation to applicant profiles with different experience histories. Do not ' +
        'assume that limited experience means low teaching potential.',
      analysis: {
        condition: 'Experience-heavy criteria combined with strict screening.',
        paragraphs: [
          'Teaching experience is an important factor when evaluating applicants. However, giving too ' +
            'much importance to experience while applying strict screening requirements may ' +
            'disadvantage newly qualified teachers.',
          'For example, a fresh graduate may have the required educational qualifications and teacher ' +
            'eligibility but limited actual teaching experience. If the system prioritizes experience ' +
            'too heavily, this applicant may receive a lower evaluation even if they have the ' +
            'knowledge and skills needed for the position.',
          'The concern is that the system may focus too much on previous work experience instead of ' +
            'considering the applicant\'s overall qualifications and abilities.'
        ],
        whyItMatters: [
          'Applicants should be evaluated based on the qualifications and competencies relevant to the ' +
            'teaching position. Experience should be considered, but it should not automatically ' +
            'determine whether someone is qualified.'
        ],
        tradeoff:
          'Prioritizing experience may help identify applicants who already have teaching backgrounds. ' +
          'However, it may also limit opportunities for fresh graduates and other capable applicants.'
      },
      evidence:
        'DepEd Teacher I qualification standards (verify the experience requirement); research on ' +
        'experience requirements as entry barriers.'
    },
    {
      id: '3',
      label: 'Interaction 3',
      pair: 'Criteria emphasis × Assessment accommodation',
      when: { criteria: 'competency-heavy', accommodation: 'standardized' },
      condition: 'Competency-heavy emphasis AND Standardized assessment only',
      points: { inclusivity: -15, fairness: -10 },
      rule:
        'IF criteria emphasis is Competency-heavy AND assessment is Standardized Assessment Only, ' +
        'THEN apply an additional negative adjustment to Inclusivity & Accessibility and Selection ' +
        'Quality.',
      because:
        'Competency assessments can depend on timing, speech, screen interaction, or presentation ' +
        'format. A single format may fail to capture the underlying teaching competency for some ' +
        'applicants.',
      note:
        'The additional accessibility and selection-quality penalty applies only to Competency-heavy ' +
        '+ Standardized assessment only. If reasonable accommodations on request are selected, this ' +
        'interaction is not activated. Accommodation should preserve the competency being assessed ' +
        'while allowing an accessible way to demonstrate it.',
      sourceNote:
        'Screening Logic names Selection Quality as the second target. The simulator follows ' +
        'Scoring & Dashboard: Fairness −10 (README 4.1).',
      analysis: {
        condition: 'Competency-heavy criteria combined with standardized assessment only.',
        paragraphs: [
          'Competency-based screening aims to determine whether applicants have the abilities needed ' +
            'for teaching. However, relying only on standardized assessments may create difficulties ' +
            'for applicants who need reasonable accommodations.',
          'For example, an applicant with a disability may have difficulty completing a particular ' +
            'assessment if the testing arrangement does not consider their accessibility needs. As a ' +
            'result, the assessment may not accurately reflect the applicant\'s actual abilities.',
          'This does not mean that recruitment standards should be lowered. Instead, applicants ' +
            'should be given reasonable opportunities to demonstrate that they meet the required ' +
            'competencies.'
        ],
        whyItMatters: [
          'A fair recruitment process should consider the different needs of applicants. Providing ' +
            'reasonable accommodations helps ensure that qualified individuals are not disadvantaged ' +
            'by assessment methods that do not consider their circumstances.'
        ],
        tradeoff:
          'Standardized assessments make it easier to compare applicants using the same criteria. ' +
          'However, without reasonable accommodations, some qualified applicants may not have an ' +
          'equal opportunity to demonstrate their abilities.'
      },
      evidence:
        'RA 7277 (Magna Carta for Disabled Persons); UN CRPD on reasonable accommodation; accessible ' +
        'assessment design guidance.'
    },
    {
      id: '4',
      label: 'Interaction 4',
      pair: 'Human oversight × Explanation and appeal',
      when: { oversight: 'review-flagged', explanation: 'reasons-appeal' },
      condition: 'Review flagged applications AND Reasons plus formal appeal',
      points: { transparency: 10, accountability: 10 },
      rule:
        'IF oversight is Review flagged applications AND explanation is Reasons given plus formal ' +
        'appeal, THEN apply an additional positive adjustment to Transparency & Explainability and ' +
        'Accountability & Oversight.',
      because:
        'Reasons make a recommendation more understandable, while human review and an appeal route ' +
        'provide a way to contest errors. The two safeguards reinforce each other.',
      note:
        'The additional positive adjustment applies only to Review flagged applications + Reasons ' +
        'plus formal appeal. Reasons alone, or an appeal process without a review mechanism, does not ' +
        'meet the full condition in this rule.',
      analysis: {
        condition:
          'Review flagged applications combined with reasons for screening results and a formal ' +
          'appeal process.',
        paragraphs: [
          'Human oversight allows recruitment personnel to check applications that the AI system ' +
            'identifies for further review. Providing explanations also helps applicants understand ' +
            'why their applications were recommended, flagged, or not advanced.',
          'A formal appeal process gives applicants a chance to raise concerns, correct inaccurate ' +
            'information, or request a review if they believe the screening result is incorrect.',
          'When these measures are used together, applicants have a better understanding of the ' +
            'recruitment process and the organization has a clearer way of addressing possible ' +
            'mistakes.'
        ],
        whyItMatters: [
          'Applicants should not be left wondering why their applications were rejected or placed ' +
            'under review. There should be a clear explanation and a way to raise concerns when ' +
            'something appears incorrect.'
        ],
        tradeoff:
          'Providing explanations and allowing appeals can improve trust and accountability. However, ' +
          'it also requires additional time, personnel, and administrative work.'
      },
      evidence: null
    },
    {
      id: '5a',
      label: 'Interaction 5a',
      pair: shared5.pair,
      when: { dataScope: 'extended', biasAudit: 'none' },
      condition: 'Extended applicant information AND None (bias audit)',
      points: { fairness: -15 },
      rule:
        'IF data scope is Extended applicant information AND bias audit is None, THEN apply an ' +
        'additional negative adjustment to Fairness & Equity.',
      because: shared5.because,
      note: shared5.note,
      analysis: {
        condition: 'Extended applicant information + No bias audit',
        paragraphs: [
          'Collecting more applicant information may help the organization verify qualifications and ' +
            'evaluate applications. However, without bias audits, the organization may not notice if ' +
            'certain information is affecting screening results unfairly.',
          'For example, an applicant\'s address, educational background, or employment history may ' +
            'unintentionally influence the system in ways that are not directly related to teaching ' +
            'ability.',
          'Without checking the system\'s results, these patterns may continue without being noticed.'
        ],
        whyItMatters: shared5.whyItMatters,
        tradeoff: shared5.tradeoff
      },
      evidence: shared5.evidence
    },
    {
      id: '5b',
      label: 'Interaction 5b',
      pair: shared5.pair,
      when: { dataScope: 'extended', biasAudit: 'annual' },
      condition: 'Extended applicant information AND Annual audit',
      points: { fairness: -5, dataPrivacy: -10 },
      rule: shared5.ruleWithAudit,
      because: shared5.because,
      note: shared5.note,
      analysis: {
        condition: 'Extended applicant information + Annual audit',
        paragraphs: [
          'An annual bias audit allows the organization to review the system\'s results and identify ' +
            'possible unfair patterns. This is better than having no audit because the organization ' +
            'has an opportunity to check whether the system is treating applicants fairly.',
          'However, checking the system only once a year may not be enough to identify problems ' +
            'immediately. Unfair results could continue before the next audit is conducted.',
          'The privacy adjustment also reflects the additional handling of applicant information ' +
            'required for auditing. This does not mean that conducting an audit is automatically a ' +
            'privacy violation. The organization must still ensure that personal information is ' +
            'properly protected.'
        ],
        whyItMatters: shared5.whyItMatters,
        tradeoff: shared5.tradeoff
      },
      evidence: shared5.evidence
    },
    {
      id: '5c',
      label: 'Interaction 5c',
      pair: shared5.pair,
      when: { dataScope: 'extended', biasAudit: 'continuous' },
      condition: 'Extended applicant information AND Continuous monitoring',
      points: { fairness: 0, dataPrivacy: -10 }, // Fairness 0: "penalty removed"
      rule: shared5.ruleWithAudit,
      because: shared5.because,
      note: shared5.note,
      analysis: {
        condition: 'Extended applicant information + Continuous monitoring',
        paragraphs: [
          'Continuous monitoring allows the organization to check screening results more regularly and ' +
            'identify possible problems earlier. Compared with annual auditing, it provides more ' +
            'opportunities to notice unusual patterns and address them before they continue for a ' +
            'long time.',
          'However, continuous monitoring still involves the use of applicant information. The ' +
            'organization must make sure that the information is accessed only by authorized ' +
            'personnel and used for legitimate purposes.'
        ],
        whyItMatters: shared5.whyItMatters,
        tradeoff: shared5.tradeoff
      },
      evidence: shared5.evidence
    },
    {
      id: '6',
      label: 'Interaction 6',
      pair: 'AI model scale × Data collection scope',
      when: { modelScale: 'large', dataScope: 'extended' },
      condition: 'Large model (cloud) AND Extended applicant information',
      points: { sustainability: -10, dataPrivacy: -10 },
      rule:
        'IF the system uses a Large model (cloud) AND Extended applicant information, THEN apply an ' +
        'additional negative adjustment to Environmental Sustainability and Data Privacy & Protection.',
      because:
        'A larger model processing more information per applicant can increase computing and storage ' +
        'demands. More applicant information is also sent outside the direct control of the hiring ' +
        'organization when a third-party cloud service is used.',
      note:
        'Large cloud model + extended applicant information triggers the additional sustainability ' +
        'and privacy penalties. A large model with minimum-necessary data, or a lightweight local ' +
        'model with extended data, does not activate this specific interaction, although each may ' +
        'still have individual effects.',
      analysis: {
        condition:
          'Large AI model using cloud infrastructure combined with extended applicant information.',
        paragraphs: [
          'A large cloud-based AI model may have more processing capabilities when evaluating ' +
            'applicant information. However, using a larger model and processing more data may ' +
            'require additional computing power, electricity, and storage.',
          'There are also privacy concerns when applicant information is processed through cloud ' +
            'services. Depending on the arrangement, information may be handled by external service ' +
            'providers, which creates additional responsibilities for protecting and managing ' +
            'applicant records.',
          'The organization should therefore consider whether using a larger AI model and collecting ' +
            'extensive information are really necessary for the recruitment process.'
        ],
        whyItMatters: [
          'Organizations should consider not only what technology can do but also the resources it ' +
            'requires and the possible risks to the people whose information it processes.',
          'The Data Privacy Act emphasizes the need to protect personal information, while the ' +
            'International Energy Agency\'s report on Energy and AI discusses the growing electricity ' +
            'requirements associated with AI and data centres.'
        ],
        tradeoff:
          'A larger cloud-based model may provide more advanced processing capabilities, but it may ' +
          'also increase energy consumption, computing costs, and privacy responsibilities.'
      },
      evidence:
        'Strubell et al. (2019) on energy costs of NLP; Schwartz et al. (2020), Green AI; RA 10173 ' +
        'rules on data sharing.'
    }
  ];

  /* Grouped notes for How the Model Works (README D31, D32; P13.3): one
   * "how the weight was set" and one "course concepts" note per interaction
   * group. 5a, 5b and 5c share group '5' (the id without its letter). Still to
   * be written (DEVELOPMENT.md P10.8): replace a pending value with text.
   * A rule-specific assumption is shown only if set on the interaction itself
   * (x.assumption = '...'). Non-enumerable, so the array is unchanged. */
  function pendingNote(ref) { return { status: 'pending', ref: ref }; }
  var notesByGroup = {};
  interactions.forEach(function (x) {
    var g = String(x.id).replace(/[a-z]$/, '');
    if (!notesByGroup[g]) {
      notesByGroup[g] = {
        weight: pendingNote('how the weight was set (P10.8)'),
        concepts: pendingNote('course concepts (P10.8)')
      };
    }
  });
  Object.defineProperty(interactions, 'notesByGroup', { value: notesByGroup, enumerable: false });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.interactions = interactions;
  if (typeof module !== 'undefined') module.exports = interactions;
})(typeof window !== 'undefined' ? window : globalThis);
