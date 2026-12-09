/* Ethical explanations: who gains, who loses, what is traded off (P2.7;
 * filled in P15.1 from the updated Ethical Analysis, README 6.1 amended, D37-D39).
 *
 * interactions[interactionId]
 *   gains, losses  the tab's "Who Gains and Who Loses?" text, word for word,
 *                  split at "However" (D38). 5a-5c are Interaction 5's
 *                  conditions A-C.
 * variables[variableId] (README D52, from the updated document,
 * IS201 Ethics in Wonderland Final Project (3).pdf, pp. 1-3, word for word)
 *   justification  "Ethical Justification"
 *   gainsLosses    "Who Gains and Who Loses?", one paragraph (not split)
 *   concepts       "Course Concepts Applied", one entry per concept
 * Both get `tradeoff` added below from the source, not typed here:
 *   - variable: its Screening Logic section I definition (variables.js).
 *   - interaction: its Ethical Analysis "Trade-off" (interactions.js).
 * Load after variables.js and interactions.js.
 */
(function (root) {
  'use strict';

  var explanations = {
    variables: {
      criteria: {
        justification:
          'The screening criteria affect which applicants get the opportunity to become teachers. ' +
          'Focusing too much on education or work experience may disadvantage new graduates who ' +
          'also have the skills to teach. A balanced approach considers an applicant\'s ' +
          'qualifications, experience, and competencies.',
        gainsLosses:
          'Applicants with strong academic records may benefit from qualification-heavy screening, ' +
          'while experienced teachers may benefit from experience-heavy screening. New graduates ' +
          'may have better chances under competency-heavy or balanced screening. The recruitment ' +
          'office benefits when the criteria help identify suitable applicants.',
        concepts: ['Justice and Fairness', 'Equity', 'Social Inclusion']
      },
      strictness: {
        justification:
          'Screening strictness determines how difficult it is for applicants to pass the initial ' +
          'evaluation. Strict screening helps maintain standards but may reject capable applicants ' +
          'who do not meet every requirement. Lenient screening gives more applicants a chance to ' +
          'proceed, but it may increase the staff\'s workload. Moderate screening offers a balance ' +
          'between standards and fair opportunity.',
        gainsLosses:
          'Applicants who meet all the requirements may benefit from strict screening. Those who ' +
          'are close to meeting the requirements may benefit from lenient screening. Strict ' +
          'screening may reduce staff workload, while lenient screening may require staff to review' +
          ' more applications.',
        concepts: ['Justice and Fairness', 'Equality', 'Professional Responsibility']
      },
      oversight: {
        justification:
          'Human oversight is important because AI can make mistakes when evaluating applications. ' +
          'Having recruitment personnel review flagged or all applications gives them a chance to ' +
          'identify errors before decisions are made. However, human review takes time, and ' +
          'reviewers must also avoid letting their personal biases affect the process.',
        gainsLosses:
          'Applicants benefit when a person checks their applications and corrects possible AI ' +
          'errors. Recruitment personnel also have a chance to review the system\'s ' +
          'recommendations. However, reviewing every application may increase their workload and ' +
          'cause delays.',
        concepts: ['Accountability', 'Human Responsibility', 'AI Ethics']
      },
      explanation: {
        justification:
          'Applicants should understand why the AI system gives a particular result. Providing ' +
          'reasons makes the process clearer, while a formal appeal allows applicants to question ' +
          'results they believe are wrong. However, preparing explanations and handling appeals ' +
          'takes additional time and effort from recruitment personnel.',
        gainsLosses:
          'Applicants benefit because they can understand their results and raise concerns. The ' +
          'recruitment office may also identify errors through explanations and appeals. However, ' +
          'staff will have additional tasks, and applicants may need to wait longer for a response.',
        concepts: ['Transparency', 'Accountability', 'Digital Rights']
      },
      accommodation: {
        justification:
          'Applicants should have a fair chance to show their skills and abilities. Standardized ' +
          'assessments make applicants easier to compare, but the same format may not work for ' +
          'everyone. Reasonable accommodations help applicants who need them demonstrate their ' +
          'competencies. The recruitment office must also protect any personal information ' +
          'submitted for these requests.',
        gainsLosses:
          'Applicants who can take the standard assessment comfortably may benefit from the same ' +
          'testing format. Applicants who need accommodations benefit when they are given an ' +
          'accessible way to show their abilities. However, arranging accommodations may take extra' +
          ' effort and may require applicants to share personal information.',
        concepts: ['Equity', 'Accessibility', 'Inclusivity', 'Data Privacy']
      },
      dataScope: {
        justification:
          'The recruitment office should collect only information needed for the screening process.' +
          ' This helps protect applicants\' privacy. Additional information may help verify ' +
          'qualifications, but unnecessary personal details should not affect employment decisions.',
        gainsLosses:
          'Applicants benefit when only necessary information is collected because less personal ' +
          'data is exposed. The recruitment office may benefit from extra information when it helps' +
          ' verify qualifications. However, collecting unnecessary details may put applicants\' ' +
          'privacy at risk.',
        concepts: ['Data Privacy', 'Data Protection', 'Digital Rights']
      },
      biasAudit: {
        justification:
          'The AI recruitment system should be checked to see whether it treats some groups of ' +
          'applicants unfairly. Bias audits can help identify unfair patterns. Having no audit ' +
          'saves time and resources, but problems may go unnoticed. Annual audits provide regular ' +
          'checks, while continuous monitoring checks the system more often. However, frequent ' +
          'audits also require more staff time and resources.',
        gainsLosses:
          'Applicants benefit when the system is checked for unfair results, and the recruitment ' +
          'office can use audit findings to improve it. However, continuous monitoring may increase' +
          ' staff workload and costs. Applicant information must also be protected during audits.',
        concepts: ['Justice and Fairness', 'Accountability', 'Responsible Innovation', 'AI Ethics']
      },
      modelScale: {
        justification:
          'The type of AI model affects the resources needed to run the recruitment system. A ' +
          'lightweight model that runs locally may be easier to manage but may have fewer ' +
          'capabilities. A larger cloud-based model may process more complex information, but it ' +
          'may use more computing power and energy. It may also require sharing applicant ' +
          'information with an external service provider. The institution should consider the ' +
          'model\'s benefits, cost, privacy risks, and environmental impact.',
        gainsLosses:
          'The recruitment office may benefit from a larger model if it helps process applications.' +
          ' However, it may increase operating costs and energy use. Applicants may also face ' +
          'privacy risks if their information is processed through a cloud service.',
        concepts: ['Responsible Innovation', 'Data Privacy', 'Environmental Sustainability', 'Computing Ethics']
      }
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
    explanations.variables[v.id].tradeoff = v.definition;
  });
  interactions.forEach(function (x) {
    explanations.interactions[x.id].tradeoff = x.analysis.tradeoff;
  });

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.explanations = explanations;
  if (typeof module !== 'undefined') module.exports = explanations;
})(typeof window !== 'undefined' ? window : globalThis);
