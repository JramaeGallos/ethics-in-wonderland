/* Page text for Home, How the Model Works and References (P2.8).
 *
 * Sources:
 *   home         Proposal tab §7 "Home Page Content (draft)". The page title is
 *                the site name (README D9), not the draft's title line.
 *   references   Proposal tab §8 (updated tab, 2026-12-08; README D36), as
 *                given. *…* marks text the PDF sets in italics (plus the DO 021
 *                and DM 045 titles, D36). flag 'bracket' would mark an entry
 *                with a [bracket] still to fill; none is left.
 *   frameworks, assumptions, limitations, conclusion   Ethical Analysis.
 * Pending (pending pattern; see DEVELOPMENT.md):
 *   video        YouTube link (P10.5)
 *   aiUse        AI-use declaration: [{ tool, purpose, part, review }] (P10.6, README D57)
 *   contributions  member contributions (P10.3, P10.6)
 */
(function (root) {
  'use strict';

  function pending(ref) {
    return { status: 'pending', ref: ref };
  }

  var content = {
    groupName: 'Ethics in Wonderland',
    // README D11: the 5 full names, shown as "First M. Surname", alphabetical
    // by surname (footer, Home, Contributions).
    members: [
      'Lovelle P. Aguirre',
      'Abigail Joyce P. Bailon',
      'Leiz Isobelle L. Castor',
      'Jramae A. Gallos',
      'Maria Rachel M. Saluna'
    ],

    home: {
      // Page wording for Home (P6). Headings follow Proposal §7; the button and
      // the Decide / Calculate / Reflect strip are Design 3's, adjusted to the
      // spec (8 decisions, 7 indicators, snapshot and applicant comparison).
      labels: {
        openSimulator: 'Open the simulator',
        membersLabel: 'Members',
        videoTitle: 'Video',
        scenarioTitle: 'Scenario overview',
        whyTitle: 'Why it matters',
        stakeholdersTitle: 'Who is affected (stakeholders)',
        howToUseTitle: 'How to use this site',
        factsTitle: 'Facts used above, and where they come from',
        factColumn: 'Fact', // README D24: facts table, Fact and Source only
        sourceColumn: 'Source'
      },
      strip: [
        { numeral: 'I.', title: 'Decide', text: 'Pick an applicant and set eight screening decisions.' },
        {
          numeral: 'II.',
          title: 'Calculate',
          text: 'Visible rules turn your settings into seven indicator scores and a screening result.'
        },
        {
          numeral: 'III.',
          title: 'Reflect',
          text: 'Save a snapshot, change settings and compare, or compare the three applicants. No option wins on every measure.'
        }
      ],
      scenario: [
        'Every school year, the Department of Education (DepEd) has to fill thousands of Teacher I ' +
          'positions. In 2026, the national budget created 32,916 new teaching positions, 32,047 of them ' +
          'Teacher I positions. DepEd estimated a shortage of about 30,000 teachers in 2025, and the ' +
          'Teachers Dignity Coalition, a nonprofit, put the figure closer to 65,000. Classrooms are ' +
          'crowded, and every teacher hired shapes what children learn.',
        'Division offices screen applicants against Civil Service qualification standards ' +
          '(education, training, experience and eligibility), and then score them, including ' +
          'classroom observation and teacher reflection. With so many applications, it is tempting ' +
          'to hand the first screening to artificial intelligence (AI). This simulator imagines a ' +
          'hypothetical AI system that recommends whether each Teacher I application should proceed, ' +
          'go to human review, or not proceed.',
        'You decide how the system is set up: what it prioritizes, how strict it is, how much humans ' +
          'stay involved, what data it collects, and how big a model it runs. The simulator then ' +
          'shows what changes for fairness, inclusion, transparency, accountability, privacy, the ' +
          'environment, and hiring quality. There is no perfect setup. Each choice helps some people ' +
          'and costs others.'
      ],
      whyItMatters: [
        {
          lead: 'Opportunity.',
          text:
            'A newly qualified graduate needs no prior teaching experience to apply for an ordinary ' +
            'Teacher I post, so a screen that treats experience as a requirement would contradict the ' +
            'qualification standards.'
        },
        {
          lead: 'Access.',
          text:
            'Applicants with disabilities are entitled to reasonable accommodation, and a rigid ' +
            'assessment format can hide their ability.'
        },
        {
          lead: 'Accountability.',
          text:
            'A rejected applicant needs to know why, and needs someone to ask. Public hiring is meant ' +
            'to follow merit and fitness.'
        },
        {
          lead: 'Privacy.',
          text:
            'Application files hold sensitive personal information, which the Data Privacy Act of ' +
            '2012 (RA 10173) protects.'
        },
        {
          lead: 'Sustainability.',
          text: 'Larger AI models and bigger data stores use more energy and storage.'
        }
      ],
      // README D58: each entry ends with a period.
      stakeholders: [
        'Applicants, especially new graduates, applicants with disabilities, and applicants from ' +
          'remote or low-connectivity areas.',
        'DepEd evaluators, school division HR staff, and selection boards.',
        'School heads and teachers who work alongside new hires.',
        'Learners, families and communities, who depend on who gets hired and how fast.',
        'The public and taxpayers, who fund the system and expect fair, merit-based hiring.',
        'System developers and vendors, who are responsible for how the tool is built.',
        'The environment, which bears the energy and storage cost of computing.'
      ],
      // README D25: numbered steps, then the last two sentences as a note.
      howToUse: {
        steps: [
          'Open the Simulator.',
          'Pick an applicant profile.',
          'Change the eight decisions.',
          'The dashboard updates right away.',
          'Read How the Model Works to see every rule and why it exists.'
        ],
        note: [
          'All scores are hypothetical and are meant to illustrate trade-offs.',
          'They do not predict real outcomes or describe DepEd\'s actual system.'
        ]
      },
      // README D35 (updates D26): the 5 facts from the updated Proposal tab, word
      // for word, split into Fact and Source ("Source:" prefix dropped). The
      // "Verify …" notes are resolved, so there are none.
      facts: [
        {
          fact: 'Teacher I (elementary and junior high school) requires no prior experience or training. ' +
            'Eligibility is RA 1080, as amended (teacher\'s license): Elementary or Secondary for ' +
            'elementary posts, and Secondary for junior high school posts. Senior High School positions ' +
            'have separate standards.',
          source: 'DepEd Order No. 019, s. 2025 (June 24, 2025), ' +
            'https://www.deped.gov.ph/wp-content/uploads/DO_s2025_019r.pdf'
        },
        {
          fact: 'Hiring rules for Teacher I: DepEd Order No. 007, s. 2023 on recruitment, selection, and ' +
            'appointment, as amended by DepEd Order No. 021, s. 2024.',
          source: 'DepEd Order No. 007, s. 2023 (March 22, 2023), ' +
            'https://www.deped.gov.ph/wp-content/uploads/DO_s2023_007.pdf; DepEd Order No. 021, s. 2024, ' +
            'Amendments to DepEd Order No. 007, s. 2023 (December 23, 2024), ' +
            'https://www.deped.gov.ph/wp-content/uploads/DO_s2024_021.pdf.'
        },
        {
          fact: 'In its call for Teacher I applications for SY 2026–27, which applies DepEd Order No. 007, ' +
            's. 2023, SDO Imus City allots 35 of 100 points to classroom observation/demonstration teaching ' +
            'and 25 to teacher reflection.',
          source: 'SDO Imus City Division Memorandum No. 045, s. 2026 (January 16, 2026), ' +
            'https://depedimuscity.com/portal/uploads/DM_045_S_2026.pdf'
        },
        {
          fact: 'The DBM approved 32,047 new Teacher I positions under the 2026 national budget, part of ' +
            '32,916 new teaching positions.',
          source: 'BusinessWorld, May 21, 2026 ' +
            '(bworldonline.com/the-nation/2026/05/21/751379/faster-teacher-recruitment-urged).'
        },
        {
          fact: '2025 estimates of the national teacher shortage (all positions) differed: DepEd put it at ' +
            'about 30,000, while the Teachers\' Dignity Coalition, a nonprofit, estimated about 65,000.',
          source: 'Philstar, May 21, 2025 (philstar.com/headlines/2025/05/21/2444622); BusinessWorld, ' +
            'June 3, 2025 (bworldonline.com/?p=676790).'
        }
      ]
    },

    video: pending('YouTube link'),

    references: [
      {
        text: 'Association for Computing Machinery. (2018). *ACM code of ethics and professional conduct*.',
        url: 'https://www.acm.org/code-of-ethics'
      },
      {
        text: 'Barocas, S., & Selbst, A. D. (2016). Big data\'s disparate impact. *California Law Review, 104*(3), 671–732.',
        url: 'https://doi.org/10.15779/Z38BG31'
      },
      {
        text: 'Cariaso, B., & Porcalla, D. (2025, May 21). DepEd: Shortage of teachers nationwide still at 30,000. *The Philippine Star*.',
        url: 'https://www.philstar.com/headlines/2025/05/21/2444622'
      },
      {
        text: 'Department of Education. (2023, March 22). *DepEd Order No. 007, s. 2023: Guidelines on recruitment, selection, and appointment in the Department of Education*.',
        url: 'https://www.deped.gov.ph/wp-content/uploads/DO_s2023_007.pdf'
      },
      {
        // README D36: title italicized like the other DepEd Orders (plain in the PDF).
        text: 'Department of Education. (2024, December 23). *DepEd Order No. 021, s. 2024: Amendments to DepEd Order No. 007, s. 2023 (Guidelines on the Recruitment, Selection, and Appointment in the Department of Education)*.',
        url: 'https://www.deped.gov.ph/wp-content/uploads/DO_s2024_021.pdf'
      },
      {
        text: 'Department of Education. (2025, June 24). *DepEd Order No. 019, s. 2025: Amended qualification standards for Teacher I–III, Master Teacher I–IV, and School Principal I–IV positions, and the qualification standards for newly created Teacher IV–VII and Master Teacher V positions*.',
        url: 'https://www.deped.gov.ph/wp-content/uploads/DO_s2025_019r.pdf'
      },
      {
        // README D36: title italicized (plain in the PDF).
        text: 'Department of Education, Schools Division of Imus City. (2026, January 16). *Division Memorandum No. 045, s. 2026: Call for application for Teacher I position for school year (SY) 2026-27*.',
        url: 'https://depedimuscity.com/portal/uploads/DM_045_S_2026.pdf'
      },
      {
        text: 'European Union. (2024). Regulation (EU) 2024/1689 of the European Parliament and of the Council of 13 June 2024 laying down harmonised rules on artificial intelligence (Artificial Intelligence Act). *Official Journal of the European Union*, L 2024/1689.',
        url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj'
      },
      {
        text: 'Martinez, A. L. S. (2025, June 3). PHL still lacks around 65,000 teachers, says group. *BusinessWorld*.',
        url: 'https://www.bworldonline.com/?p=676790'
      },
      {
        text: 'Raghavan, M., Barocas, S., Kleinberg, J., & Levy, K. (2020). Mitigating bias in algorithmic hiring: Evaluating claims and practices. In *Proceedings of the 2020 Conference on Fairness, Accountability, and Transparency* (pp. 469–481). Association for Computing Machinery.',
        url: 'https://doi.org/10.1145/3351095.3372828'
      },
      {
        text: 'Republic of the Philippines. (1992). *Magna Carta for Disabled Persons* (Republic Act No. 7277).',
        url: 'https://lawphil.net/statutes/repacts/ra1992/ra_7277_1992.html'
      },
      {
        text: 'Republic of the Philippines. (2012). *Data Privacy Act of 2012* (Republic Act No. 10173).',
        url: 'https://www.privacy.gov.ph/data-privacy-act/'
      },
      {
        text: 'Schwartz, R., Dodge, J., Smith, N. A., & Etzioni, O. (2020). Green AI. *Communications of the ACM, 63*(12), 54–63.',
        url: 'https://doi.org/10.1145/3381831'
      },
      {
        text: 'Sinaking, E. M. P. (2026, May 21). Faster teacher recruitment urged. *BusinessWorld*.',
        url: 'https://www.bworldonline.com/the-nation/2026/05/21/751379/faster-teacher-recruitment-urged/'
      },
      {
        text: 'Strubell, E., Ganesh, A., & McCallum, A. (2019). Energy and policy considerations for deep learning in NLP. In *Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics* (pp. 3645–3650). Association for Computational Linguistics.',
        url: 'https://doi.org/10.18653/v1/P19-1355'
      },
      {
        text: 'United Nations. (2006). *Convention on the rights of persons with disabilities*.',
        url: 'https://www.un.org/development/desa/disabilities/convention-on-the-rights-of-persons-with-disabilities.html'
      }
    ],

    // README D57: the team's AI-use table (IS201 Ethics in Wonderland Final
    // Project (2).pdf, Dec 9), word for word. Shown as written, including
    // Claude's purpose (no closing words) and "screening logi." (team notes).
    aiUse: [
      {
        tool: 'ChatGPT',
        purpose:
          'Asked feedback for the drafted rules and interactions.',
        part: 'Screening Logic',
        review:
          'Output was verified by reviewing the document carefully and tested the logic by ' +
          'relating some real life scenarios to validate if the rules make sense.'
      },
      {
        tool: 'Claude',
        purpose:
          'To check factual statements and sources about DepEd Teacher I recruitment, improve the' +
          ' accuracy',
        part: 'The facts and sources supporting the Home Page content and the References section',
        review:
          'The findings were checked against the source pages and documents, with page or item ' +
          'reference given for several of them. We reviewed the findings and suggestions by ' +
          'opening each source and comparing the figures, dates and wording.'
      },
      {
        tool: 'Gemini',
        purpose:
          'For tabulating score matrix and cleaning up data (contradicting logic etc)',
        part: 'Scoring and Dashboard',
        review:
          'Values were checked each row and validated against screening logi.'
      },
      {
        tool: 'Claude Code',
        purpose:
          'AI Assistant in developing the interactive web page.',
        part: 'Web Development',
        review:
          'The team is responsible for deciding the overall UI design, including the color ' +
          'palette and theme. All AI-generated code is reviewed and verified by the assigned ' +
          'developer before being manually committed and pushed to GitHub. The team also conducts' +
          ' manual quality assurance (QA) of the entire system, using AI assistants to help ' +
          'implement necessary fixes and updates.'
      }
    ],

    // Page wording for About this Project (P7; renamed in P11.2, README D10). Section
    // headings follow the spec's Page 4 list. No section has an intro line
    // (README D46, D47).
    referencesPage: {
      referencesTitle: 'References',
      bracketFlag: 'Still to complete',
      aiUseTitle: 'Declaration of AI use',
      contributionsTitle: 'Who did what',
      // README D24, D29: two columns, Member and Contribution (role + contribution).
      columns: { member: 'Member', contribution: 'Contribution' },
      // README D57: laid out like Who did what.
      aiColumns: { tool: 'AI tool', use: 'Use' },
      aiPurpose: 'Purpose',
      aiReview: 'How the output was reviewed, verified, and revised',
      linkLabel: 'Link' // references show "Link ↗"; full URL on hover and in print (D24)
    },

    // Who did what (README D29). Roles from the spec (p. 2); full names are
    // README D11; rows sorted by surname as on Home (D46). Contribution text rewritten from the spec drafts, with counts
    // from the Screening Logic (7 indicators, 8 variables, 6 interactions).
    team: [
      {
        member: 'Lovelle P. Aguirre',
        role: 'Ethical Analysis & Documentation',
        contribution:
          'Works out the calculations and explanations for the six variable interactions, and documents the ' +
          'ethical justifications, assumptions, limitations and AI use.'
      },
      {
        member: 'Abigail Joyce P. Bailon',
        role: 'Screening Logic',
        contribution:
          'Turns the eight decision variables into detailed screening rules, defines how each applicant profile ' +
          'is evaluated, and sets the screening outcomes.'
      },
      {
        member: 'Leiz Isobelle L. Castor',
        role: 'Scoring & Dashboard',
        contribution:
          'Develops the scoring formulas and weights for the seven consequence indicators, and prepares the ' +
          'scoring matrix and dashboard specifications.'
      },
      {
        member: 'Jramae A. Gallos',
        role: 'Website Development & Integration',
        contribution:
          'Designs and builds the four pages, implements the simulator, brings the group\'s work together, and ' +
          'deploys the site on GitHub Pages.'
      },
      {
        member: 'Maria Rachel M. Saluna',
        role: 'Project Proposal & Research',
        contribution:
          'Drafts the project proposal, checks DepEd policies against credible references, and prepares the ' +
          'Home page content.'
      }
    ],

    frameworks: {
      intro:
        'The project considers several ethical principles to help explain why AI-assisted recruitment ' +
        'should be designed and managed responsibly.',
      items: [
        {
          title: 'Justice and Fairness',
          paragraphs: [
            'Fairness means giving applicants equal opportunities to demonstrate their qualifications ' +
              'and abilities. Recruitment decisions should be based on requirements that are relevant ' +
              'to the position.',
            'In the simulator, this principle is reflected in the screening criteria, screening ' +
              'strictness, human oversight, and assessment accommodation variables.',
            'For example, prioritizing teaching experience too heavily may disadvantage newly ' +
              'qualified teachers. Similarly, using standardized assessments without reasonable ' +
              'accommodations may create difficulties for applicants who need them.',
            'The system should therefore consider applicants based on their overall qualifications ' +
              'and competencies rather than relying too heavily on only one factor.'
          ]
        },
        {
          title: 'Rights-Based Ethical Approach',
          paragraphs: [
            'This approach recognizes that applicants have rights that should be respected throughout ' +
              'the recruitment process.',
            'Applicants should not be treated simply as information or scores processed by an AI ' +
              'system. Their personal information must be protected, and they should have reasonable ' +
              'opportunities to understand and question screening results.',
            'This is why the simulator considers data privacy, explanations, and the appeal process as ' +
              'important parts of responsible recruitment.'
          ]
        },
        {
          title: 'Professional Responsibility and Accountability',
          paragraphs: [
            'Even when AI is used in recruitment, the responsibility for the process should remain with ' +
              'the organization and the people managing it.',
            'Recruitment personnel should review questionable recommendations instead of accepting ' +
              'every AI result without checking. System developers and administrators should also make ' +
              'sure that the system is properly tested, maintained, and protected.',
            'The organization should have clear procedures for handling errors, complaints, and ' +
              'possible unfair results.',
            'AI should help recruitment personnel make decisions, but it should not completely replace ' +
              'their professional judgment.'
          ]
        },
        {
          title: 'Privacy and Data Protection',
          paragraphs: [
            'Teacher applicants provide personal information such as their names, educational ' +
              'backgrounds, employment records, and other documents required for recruitment.',
            'Under Republic Act No. 10173, or the Data Privacy Act of 2012, personal information must ' +
              'be collected and processed for legitimate purposes. Organizations should also avoid ' +
              'collecting information that is not necessary for the intended purpose.',
            'In the simulator, this concern is reflected in the data collection scope and AI model ' +
              'scale variables.',
            'The organization should ensure that applicant information is properly protected and ' +
              'accessed only by authorized personnel.'
          ]
        }
      ]
    },

    assumptions: {
      intro: 'The simulator is based on the following assumptions:',
      items: [
        'The proposed AI system is used only to assist in the initial screening of applicants for ' +
          'DepEd Teacher I positions.',
        'The system evaluates applicant profiles using selected criteria, including educational ' +
          'qualifications, teaching experience, competencies, and other relevant requirements.',
        'The sample applicant profiles represent different situations: a newly qualified graduate, ' +
          'an experienced teacher, and an applicant who requires reasonable accommodations.',
        'Teaching experience, educational qualifications, and competencies are important ' +
          'considerations, but no single criterion should automatically determine an applicant\'s ' +
          'overall qualification.',
        'Strict screening thresholds may reduce the number of applicants recommended to proceed to ' +
          'the next recruitment stage.',
        'Human review can help identify errors and questionable recommendations, although human ' +
          'reviewers may also have personal biases or make mistakes.',
        'Bias audits and continuous monitoring can help identify possible unfair patterns, but they ' +
          'cannot guarantee that all forms of bias will be eliminated.',
        'Collecting additional applicant information may help with evaluation but also creates ' +
          'greater privacy and data protection responsibilities.',
        'A large cloud-based AI model is assumed to require more computing resources than a ' +
          'lightweight model running locally. Actual resource consumption will depend on the ' +
          'technology and how it is implemented.',
        'The scores and adjustments used in the simulator are hypothetical values created by the ' +
          'group to demonstrate possible ethical consequences.',
        'The screening recommendations are limited to Proceed, Human Review, and Do Not Proceed. ' +
          'They do not represent final hiring or appointment decisions.',
        'The final consequence scores depend on the combined effects of the selected decision ' +
          'variables and the additional interaction rules.'
      ],
      outro:
        'These assumptions help establish the conditions used by the simulator when comparing ' +
        'different recruitment configurations.'
    },

    limitations: {
      intro:
        'Although the simulator helps explain the possible effects of different AI screening ' +
        'decisions, it cannot represent every situation that may happen in actual teacher recruitment.',
      items: [
        {
          title: 'Hypothetical Scores and Weights',
          text:
            'The scores and adjustments used in the simulator are created for educational purposes. ' +
            'They are not actual measurements of fairness, accountability, inclusivity, transparency, ' +
            'sustainability, data privacy, or worker well-being in DepEd recruitment.'
        },
        {
          title: 'Simplified Recruitment Process',
          text:
            'Actual teacher recruitment involves several requirements, including document ' +
            'verification, eligibility checks, assessments, and selection procedures. The simulator ' +
            'only covers selected parts of the initial screening process.'
        },
        {
          title: 'Limited Applicant Profiles',
          text:
            'The sample applicants cannot represent all possible qualifications, experiences, and ' +
            'personal circumstances of actual teacher applicants.'
        },
        {
          title: 'Human Review Is Not Always Perfect',
          text:
            'Human oversight can help identify errors in AI recommendations, but human reviewers can ' +
            'also make mistakes or have personal biases. Having a human reviewer does not ' +
            'automatically guarantee a fair decision.'
        },
        {
          title: 'Bias Auditing Cannot Guarantee Fairness',
          text:
            'Audits and monitoring can help identify possible unfair patterns, but their effectiveness ' +
            'depends on the quality of the data, the methods used, and whether the organization takes ' +
            'action when problems are found.'
        },
        {
          title: 'Limited Privacy and Cybersecurity Assessment',
          text:
            'The simulator identifies possible privacy and data protection concerns, but it does not ' +
            'conduct actual security testing or determine whether a real recruitment system fully ' +
            'complies with data protection requirements.'
        },
        {
          title: 'Estimated Environmental Impact',
          text:
            'The sustainability scores are based on simplified assumptions about computing ' +
            'requirements. The simulator does not directly measure electricity consumption, carbon ' +
            'emissions, or the actual environmental impact of a specific AI model.'
        },
        {
          title: 'Different Implementation Conditions',
          text:
            'The effects of a particular screening configuration may vary depending on the ' +
            'organization\'s policies, available resources, applicant population, and the way the ' +
            'system is developed and implemented.'
        },
        {
          title: 'Scores Are Not Probabilities',
          text:
            'The consequence scores are intended to compare different configurations. For example, a ' +
            'fairness score of 70 does not mean that an applicant has a 70% chance of being treated ' +
            'fairly. The scores only represent the hypothetical effects assigned by the group\'s model.'
        }
      ],
      outro:
        'Because of these limitations, the simulator should be used as a learning tool for ' +
        'understanding ethical trade-offs, not as an actual recruitment system or a tool for ' +
        'predicting hiring decisions.'
    },

    conclusion: [
      'AI can help make the initial recruitment process faster and more organized, but it also brings ' +
        'responsibilities that should not be overlooked. The way an AI screening system is configured ' +
        'can affect applicants\' opportunities, the fairness of the evaluation, the protection of ' +
        'personal information, and the organization\'s accountability.',
      'The interactions in this simulator show that a decision may have different effects when ' +
        'combined with another decision. For example, strict screening may help maintain recruitment ' +
        'standards, but when there is no human oversight, qualified applicants may be unfairly ' +
        'rejected. Similarly, collecting more applicant information may help with evaluation, but it ' +
        'can also create privacy concerns.',
      'These examples show why organizations should not focus only on the efficiency of AI. They ' +
        'should also consider human review, clear explanations, reasonable accommodations, regular ' +
        'bias monitoring, and proper data protection.',
      'Overall, AI should be used to assist recruitment personnel rather than completely replace ' +
        'their judgment. The goal is to make the recruitment process more efficient while ensuring ' +
        'that applicants are treated fairly and their rights are respected.'
    ]
  };

  root.Sim = root.Sim || {};
  root.Sim.data = root.Sim.data || {};
  root.Sim.data.siteContent = content;
  if (typeof module !== 'undefined') module.exports = content;
})(typeof window !== 'undefined' ? window : globalThis);
