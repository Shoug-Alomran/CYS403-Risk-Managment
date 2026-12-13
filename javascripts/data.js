/* ==========================================================================
   Shared content definitions. All text comes from the CYS403 project spec.
   ========================================================================== */
(function () {
  "use strict";

  const D = {};

  /* Required report sections, in order. Target pages total 19 (15-20 allowed).
     The appendix is excluded: screenshots and diagrams do not count. */
  D.REPORT_SECTIONS = [
    {
      id: "cover", en: "Coursework Cover Sheet", ar: "صفحة غلاف العمل", pages: 1, counts: true,
      must: "Course title and the names of all group members.",
      questions: [
        "Is the course title written exactly (CYS403 Security Risk Management, Governance and Control)?",
        "Are all four member names (and IDs if your instructor asks) listed?",
        "Is the chosen company named so the reader knows the scope immediately?"
      ]
    },
    {
      id: "toc", en: "Table of Contents", ar: "جدول المحتويات", pages: 1, counts: true,
      must: "Titles, subtitles and page numbers.",
      questions: [
        "Is it generated automatically from Heading styles (so page numbers stay correct)?",
        "Did you click Update Table > Update entire table after the final edit?",
        "Do subtitles (Heading 2) appear as well as the main titles?"
      ]
    },
    {
      id: "exec", en: "Executive Summary", ar: "الملخص التنفيذي", pages: 1, counts: true,
      must: "A short stand-alone summary of the whole report.",
      questions: [
        "Could a manager read only this page and know the company, the major security issues, the top risks and what you recommend?",
        "Does it state the main risk decisions (avoid, transfer, mitigate, accept) and the expected CIA improvement?",
        "Was it written last, after every other section was final?"
      ]
    },
    {
      id: "intro", en: "Introduction", ar: "المقدمة", pages: 1.5, counts: true,
      must: "Context of the company and the purpose and scope of the report.",
      questions: [
        "What does the company do, who are its customers and which online service are you assessing?",
        "What is its operating context in KSA (political, socio-economic, security, environmental, natural)?",
        "What is the purpose of the report and how is it organised?"
      ]
    },
    {
      id: "state", en: "State-of-the-Art / Current Security Situation", ar: "الوضع الأمني الحالي للشركة", pages: 3, counts: true,
      must: "Analyse the company's current security situation and highlight the major security issues.",
      questions: [
        "What security measures does the company publicly describe (security page, FAQ, privacy policy, app store notes)?",
        "Have there been reported incidents, fraud campaigns or phishing targeting its customers?",
        "What are the major security issues you identified, and what evidence supports each one?",
        "What are the company's strengths, not only its weaknesses?"
      ]
    },
    {
      id: "rmp", en: "Risk Management Plan", ar: "خطة إدارة المخاطر", pages: 8.5, counts: true,
      must: "Identify, assess and evaluate risks; recommend a control per risk; classify by the six IS components; mitigation, residual risk, implementation, monitoring; enhanced approach and CIA.",
      questions: [
        "Is every risk classified under people, procedures, data, software, hardware or networks?",
        "For each risk: impact, likelihood, risk level, comparison with the approved risk matrix, and a risk decision?",
        "Does each risk have a recommended control technique and a residual risk assessment?",
        "Did you cover implementation (options, security plan, resources, accountabilities, communication) and monitor, review and correct?"
      ],
      sub: [
        { id: "rmp-context", en: "Threat and risk assessment: concept, mission, context", pages: 1 },
        { id: "rmp-register", en: "Risk identification by six IS components (risk register)", pages: 1.5 },
        { id: "rmp-assess", en: "Risk assessment: impact, likelihood, matrix, decisions", pages: 1.5 },
        { id: "rmp-auth", en: "Authentication (login and transactions) and confidentiality evaluation", pages: 1.5 },
        { id: "rmp-policy", en: "Customer-facing policies and guidelines vs. standards", pages: 1 },
        { id: "rmp-mitigation", en: "Mitigation, residual risk, implementation, monitoring", pages: 1 },
        { id: "rmp-enhanced", en: "Enhanced security approach and CIA triad improvement", pages: 1 }
      ]
    },
    {
      id: "conclusion", en: "Conclusion", ar: "الخاتمة", pages: 1, counts: true,
      must: "Summarise findings and recommendations.",
      questions: [
        "Does it restate the most important risks and how your plan treats them?",
        "Does it avoid introducing new material that is not in the body?",
        "Does it mention limitations (public information only) and next steps?"
      ]
    },
    {
      id: "refs", en: "References", ar: "المراجع", pages: 2, counts: true,
      must: "20 to 30 references, all cited in the text.",
      questions: [
        "Are there between 20 and 30 references?",
        "Is every reference cited in the text, and every in-text citation in the list?",
        "Are they in one consistent style (e.g. APA 7) and sorted alphabetically?"
      ]
    },
    {
      id: "appendix", en: "Appendix", ar: "الملحق", pages: 0, counts: false,
      must: "Screenshots and diagrams (not counted in the 15-20 pages).",
      questions: [
        "Is every screenshot captioned (Figure A1, A2...) and referred to from the body?",
        "Are personal details in screenshots blurred?",
        "Did you include the heat map / risk matrix diagram and any architecture diagrams?"
      ]
    }
  ];

  D.FORMAT_CHECKLIST = [
    { id: "a4", en: "Single-sided A4 pages" },
    { id: "headings", en: "Headings capitalized, bold and left aligned" },
    { id: "spacing", en: "1.5 line spacing" },
    { id: "justified", en: "Body text justified" },
    { id: "font", en: "Times New Roman, size 12" },
    { id: "header", en: "Header on every page" },
    { id: "footer", en: "Footer on every page" },
    { id: "pagenum", en: "Page number on every page" },
    { id: "spell", en: "Spell-checked" },
    { id: "proof", en: "Proofread by someone other than the author of each section" }
  ];

  D.SUBMISSION_CHECKLIST = [
    { id: "cover-names", en: "Cover sheet shows the course title and all group member names" },
    { id: "toc-updated", en: "Table of contents shows titles, subtitles and page numbers, updated after the final edit" },
    { id: "length", en: "Body is 15 to 20 pages, not counting screenshots and diagrams" },
    { id: "appendix", en: "Screenshots and diagrams are in the appendix" },
    { id: "refs", en: "20 to 30 references, every one cited in the text" },
    { id: "plag", en: "Similarity check done and below 5% (above 5% = grade 0)" },
    { id: "soft", en: "Softcopy submitted by Week 12" },
    { id: "print", en: "Printed copy submitted by Week 12" }
  ];

  D.SCORE_LEVELS = [
    { v: "", en: "-- score --", ar: "-- الدرجة --" },
    { v: "1.25", en: "1.25 Adequately", ar: "1.25 بشكل كافٍ" },
    { v: "1", en: "1 Mostly", ar: "1 غالبًا" },
    { v: "0.6", en: "0.6 Somewhat", ar: "0.6 إلى حد ما" },
    { v: "0.3", en: "0.3 Poorly", ar: "0.3 بشكل ضعيف" },
    { v: "0", en: "0 Does not", ar: "0 لا يستوفي" }
  ];

  D.STATUSES = [
    { v: "todo", en: "Not started", ar: "لم يبدأ" },
    { v: "doing", en: "In progress", ar: "قيد التنفيذ" },
    { v: "review", en: "In review", ar: "قيد المراجعة" },
    { v: "done", en: "Done", ar: "مكتمل" }
  ];

  D.REPORT_RUBRIC = [
    { id: "r1", en: "Introduction", ar: "المقدمة", section: "Introduction",
      good: "Clearly introduces the chosen KSA company, its services and context, and the purpose and structure of the report." },
    { id: "r2", en: "Executive Summary", ar: "الملخص التنفيذي", section: "Executive Summary",
      good: "A stand-alone one-page summary of the issues found, the top risks, the decisions taken and the recommendations." },
    { id: "r3", en: "Plagiarism", ar: "الانتحال", section: "Whole report",
      good: "Own words throughout, every source cited. Similarity above 5% means a grade of 0 for the project." },
    { id: "r4", en: "Document Formatting", ar: "تنسيق المستند", section: "Whole report",
      good: "A4 single-sided; capitalized, bold, left-aligned headings; 1.5 spacing; justified; Times New Roman 12; header, footer and page number on every page; spell-checked and proofread." },
    { id: "r5", en: "Submit on Time", ar: "التسليم في الموعد", section: "Submission",
      good: "Softcopy and printed copy submitted by Week 12. Late submission loses half of the total marks." },
    { id: "r6", en: "Current security situation and major issues", ar: "تحليل الوضع الأمني الحالي وأبرز المشكلات", section: "State-of-the-Art",
      good: "Analyses the company's current security situation from evidence and clearly highlights the major security issues." },
    { id: "r7", en: "Risk management plan", ar: "خطة إدارة المخاطر", section: "Risk Management Plan",
      good: "Identifies, assesses and evaluates risks, recommends a control technique for each, and classifies them by the six IS components (people, procedures, data, software, hardware, networks)." },
    { id: "r8", en: "Authentication and data confidentiality techniques", ar: "تقييم تقنيات المصادقة وسرية البيانات", section: "Risk Management Plan (auth evaluation)",
      good: "Evaluates login and transaction authentication and data confidentiality techniques, using the company's security policy/FAQ as evidence where useful." },
    { id: "r9", en: "Customer security policies vs standards", ar: "تحليل سياسات العملاء الأمنية مقابل المعايير", section: "Risk Management Plan (policy analysis)",
      good: "Analyses the security policies and guidelines the company gives its customers against recognised security standards." },
    { id: "r10", en: "Enhanced security approach", ar: "نهج أمني محسّن", section: "Risk Management Plan (enhanced approach)",
      good: "Proposes a concrete enhanced security approach that addresses the existing issues found." },
    { id: "r11", en: "CIA triad improvement", ar: "تحسين ثلاثية CIA", section: "Risk Management Plan (CIA)",
      good: "Discusses how the proposed approach improves confidentiality, integrity and availability." },
    { id: "r12", en: "Conclusion", ar: "الخاتمة", section: "Conclusion",
      good: "Concisely summarises the findings and recommendations without adding new material." }
  ];

  D.PRES_RUBRIC = [
    { id: "p1", en: "Introduction", ar: "المقدمة", good: "Introduces the team, the chosen company and the scope within the first minute." },
    { id: "p2", en: "Contents and Explanation", ar: "المحتوى والشرح", good: "Explains the current situation, risk plan, matrix, controls, residual risk and CIA clearly and correctly." },
    { id: "p3", en: "Presentation Skills", ar: "مهارات العرض", good: "Speaks to the audience (not the slides), clear voice, smooth hand-overs between the four members." },
    { id: "p4", en: "Q&A", ar: "الأسئلة والأجوبة", good: "Answers examiner questions confidently and accurately; any member can answer about any part." },
    { id: "p5", en: "Conclusion", ar: "الخاتمة", good: "Summarises the key risks and recommendations in one clear closing slide." },
    { id: "p6", en: "Slide Creativity", ar: "إبداع الشرائح", good: "Readable, consistent PowerPoint slides with visuals (heat map, tables, diagrams) instead of text walls." },
    { id: "p7", en: "Time Management", ar: "إدارة الوقت", good: "Stays within 10 to 15 minutes with balanced time per speaker." },
    { id: "p8", en: "References", ar: "المراجع", good: "Shows sources on slides and a references slide." }
  ];

  D.COMPONENTS = [
    { id: "people", en: "People", ar: "الأفراد" },
    { id: "procedures", en: "Procedures", ar: "الإجراءات" },
    { id: "data", en: "Data", ar: "البيانات" },
    { id: "software", en: "Software", ar: "البرمجيات" },
    { id: "hardware", en: "Hardware", ar: "العتاد" },
    { id: "networks", en: "Networks", ar: "الشبكات" }
  ];

  D.AUTH_GROUPS = [
    {
      id: "login", en: "Login authentication", ar: "المصادقة عند تسجيل الدخول",
      items: [
        { id: "pwd", en: "Password rules", hint: "Minimum length, complexity, reuse and expiry rules shown at sign-up or in the FAQ." },
        { id: "otp_sms", en: "OTP / SMS at login", hint: "Is a one-time code sent by SMS on login or only on new devices? SMS OTP is weaker than app-based factors (SIM swap)." },
        { id: "authenticator", en: "Authenticator app / push", hint: "TOTP apps or in-app push approval. Note whether it is optional or enforced." },
        { id: "biometrics", en: "Biometrics", hint: "Face ID / fingerprint in the mobile app; usually a local unlock of a stored credential." },
        { id: "nafath", en: "National SSO (e.g. Nafath)", hint: "Does the service accept Nafath / the National Single Sign-On for identity verification?" },
        { id: "device", en: "Device binding", hint: "Is the account bound to a registered device, with re-verification when the device changes?" },
        { id: "lockout", en: "Lockout / rate limiting", hint: "Described lockout after failed attempts. Read the FAQ: do NOT test this against any account." }
      ]
    },
    {
      id: "tx", en: "Transaction authentication", ar: "مصادقة المعاملات",
      items: [
        { id: "tx_otp", en: "Transaction OTP", hint: "OTP per payment or when adding a beneficiary." },
        { id: "3ds", en: "3-D Secure", hint: "Card payments verified with the issuer (e.g. mada / Visa / Mastercard secure pages)." },
        { id: "signing", en: "Transaction signing", hint: "The code is bound to the amount and beneficiary, so a stolen code cannot approve a different transaction." },
        { id: "limits", en: "Limits / cooling-off", hint: "Daily limits, new-beneficiary waiting periods, limits that need extra verification to raise." },
        { id: "notify", en: "Notifications", hint: "Real-time SMS / push / email alerts for logins, payments and profile changes." }
      ]
    },
    {
      id: "conf", en: "Data confidentiality", ar: "سرية البيانات",
      items: [
        { id: "tls", en: "TLS version", hint: "Browser certificate viewer or a public TLS scanner report: TLS 1.2/1.3 only, HSTS, valid certificate." },
        { id: "rest", en: "Encryption at rest", hint: "Usually only stated in the security page or privacy policy. If not disclosed, say so: that is a finding." },
        { id: "masking", en: "Data masking", hint: "Card numbers, IBANs, national IDs and phone numbers partly hidden in the UI and messages." },
        { id: "session", en: "Session timeout", hint: "Automatic logout after inactivity; re-authentication before sensitive actions." },
        { id: "privacy", en: "Privacy policy", hint: "What is collected, why, who it is shared with, retention, user rights (compare with PDPL)." }
      ]
    }
  ];

  D.POLICY_ITEMS = [
    { id: "phishing", en: "Anti-phishing advice", ar: "إرشادات مكافحة التصيد", hint: "Official domains and channels, 'we will never ask for your OTP or password', SMS and call scam warnings." },
    { id: "password", en: "Password advice", ar: "إرشادات كلمات المرور", hint: "Guidance on strong, unique passwords, not sharing credentials, enabling extra factors." },
    { id: "fraud", en: "Fraud reporting", ar: "الإبلاغ عن الاحتيال", hint: "A clear, 24/7 channel to report fraud or a compromised account (hotline, in-app, email) and what happens next." },
    { id: "privacy", en: "Privacy notice", ar: "إشعار الخصوصية", hint: "Purposes, legal basis, sharing, retention, data subject rights and contact for the data protection officer." },
    { id: "terms", en: "Terms and conditions", ar: "الشروط والأحكام", hint: "Customer and company security responsibilities, liability for unauthorised transactions, account suspension." }
  ];

  D.STANDARDS = [
    {
      id: "ecc", en: "NCA Essential Cybersecurity Controls (ECC)", short: "NCA ECC",
      body: "National Cybersecurity Authority (NCA), Saudi Arabia",
      scope: "Minimum cybersecurity requirements for government organisations and private organisations owning, operating or hosting critical national infrastructure. Organised into main domains (governance, defense, resilience, third-party and cloud, industrial control systems) with subdomains and controls.",
      use: "Map customer-facing guidance to awareness, identity and access management, data and information protection, and incident management controls.",
      url: "https://nca.gov.sa"
    },
    {
      id: "sama", en: "SAMA Cyber Security Framework", short: "SAMA CSF",
      body: "Saudi Central Bank (SAMA)",
      scope: "Applies to SAMA-regulated member organisations: banks, insurance, finance companies, payment service providers. Domains cover leadership and governance, risk management and compliance, operations and technology, and third-party security. Use it for online banking and payment gateway choices.",
      use: "Customer awareness, authentication of online and mobile channels, fraud management and complaint handling.",
      url: "https://www.sama.gov.sa"
    },
    {
      id: "pdpl", en: "Personal Data Protection Law (PDPL)", short: "PDPL",
      body: "Saudi Data and AI Authority (SDAIA) as the competent authority",
      scope: "Governs the collection, processing, disclosure and retention of personal data of individuals in KSA, including data subject rights and breach notification. Implementing regulations add detail.",
      use: "Benchmark the privacy notice: purposes, consent, sharing, retention, rights, cross-border transfer and breach notification.",
      url: "https://sdaia.gov.sa"
    },
    {
      id: "iso", en: "ISO/IEC 27001 and 27002", short: "ISO 27001/27002",
      body: "ISO and IEC (international)",
      scope: "27001 specifies requirements for an information security management system (ISMS) including risk assessment and treatment; 27002 gives guidance on the reference controls, grouped into organizational, people, physical and technological themes.",
      use: "Map risks and controls to control themes; frame your risk treatment as ISMS-style risk assessment and treatment.",
      url: "https://www.iso.org/standard/27001"
    },
    {
      id: "nist", en: "NIST Cybersecurity Framework (CSF)", short: "NIST CSF",
      body: "U.S. National Institute of Standards and Technology",
      scope: "Voluntary framework of outcomes organised into core functions (Govern, Identify, Protect, Detect, Respond, Recover in CSF 2.0).",
      use: "Organise your enhanced approach by function, e.g. Protect (MFA, awareness), Detect (fraud monitoring), Respond (fraud reporting).",
      url: "https://www.nist.gov/cyberframework"
    }
  ];

  D.TIMELINE = [
    { week: 6, en: "Kick-off", ar: "الانطلاق", tasks: [
      { id: "w6a", en: "Form the group, fill in member names on the Team page" },
      { id: "w6b", en: "Shortlist 2-3 KSA companies and compare public security info" },
      { id: "w6c", en: "Lock in the company; set the real Week 12 and presentation dates" }
    ] },
    { week: 7, en: "Research", ar: "البحث", tasks: [
      { id: "w7a", en: "Collect evidence: security page, FAQ, privacy policy, app store notes, news" },
      { id: "w7b", en: "Add the first 10 references" },
      { id: "w7c", en: "Draft notes on context and the current security situation" }
    ] },
    { week: 8, en: "Identify", ar: "التحديد", tasks: [
      { id: "w8a", en: "Risk register: at least two risks per IS component" },
      { id: "w8b", en: "Complete the authentication and confidentiality worksheet" }
    ] },
    { week: 9, en: "Assess", ar: "التقييم", tasks: [
      { id: "w9a", en: "Score impact and likelihood; agree the risk matrix; take risk decisions" },
      { id: "w9b", en: "Policy and standards analysis" },
      { id: "w9c", en: "References up to 20" }
    ] },
    { week: 10, en: "Mitigate", ar: "المعالجة", tasks: [
      { id: "w10a", en: "Controls, residual risk and implementation plan" },
      { id: "w10b", en: "Enhanced approach and CIA discussion" },
      { id: "w10c", en: "Draft Introduction and State-of-the-Art" }
    ] },
    { week: 11, en: "Draft and polish", ar: "المسودة والتحسين", tasks: [
      { id: "w11a", en: "Full draft merged into one Word file with styles" },
      { id: "w11b", en: "Executive Summary and Conclusion written last" },
      { id: "w11c", en: "Formatting checklist, proofreading, similarity check below 5%" },
      { id: "w11d", en: "Start the slide deck" }
    ] },
    { week: 12, en: "Submission", ar: "التسليم", milestone: true, tasks: [
      { id: "w12a", en: "Submit softcopy" },
      { id: "w12b", en: "Submit printed copy" },
      { id: "w12c", en: "Rehearse once with the timer" }
    ] },
    { week: 13, en: "Presentations", ar: "العروض", milestone: true, tasks: [
      { id: "w13a", en: "Two timed rehearsals (10-15 min) and Q&A flashcards" },
      { id: "w13b", en: "Present (if scheduled in Week 13)" }
    ] },
    { week: 14, en: "Presentations", ar: "العروض", milestone: true, tasks: [
      { id: "w14a", en: "Present (if scheduled in Week 14)" }
    ] }
  ];

  /* Default slide plan: total 12.5 minutes. */
  D.DEFAULT_SLIDES = [
    { id: "s1", title: "Title, team and agenda", criterion: "p1", min: 0.75 },
    { id: "s2", title: "The company and scope", criterion: "p1", min: 1 },
    { id: "s3", title: "Current security situation and major issues", criterion: "p2", min: 1.5 },
    { id: "s4", title: "Risk identification by the six IS components", criterion: "p2", min: 1.5 },
    { id: "s5", title: "Risk matrix and heat map (inherent risk)", criterion: "p2", min: 1.5 },
    { id: "s6", title: "Control strategies and residual risk", criterion: "p2", min: 1.5 },
    { id: "s7", title: "Authentication and confidentiality evaluation", criterion: "p2", min: 1.25 },
    { id: "s8", title: "Customer policies vs. standards", criterion: "p2", min: 1 },
    { id: "s9", title: "Enhanced approach and CIA improvement", criterion: "p2", min: 1.5 },
    { id: "s10", title: "Conclusion", criterion: "p5", min: 0.75 },
    { id: "s11", title: "References", criterion: "p8", min: 0.25 },
    { id: "s12", title: "Questions? (Q&A time is outside the talk)", criterion: "p4", min: 0 }
  ];

  D.CHAPTERS = {
    base: "https://shoug-tech.com/academics/cybersecurity/cys403/slide-breakdowns/",
    4: { en: "Ch 4: Risk Management Lifecycle", url: "04-chapter-4-risk-management-lifecycle/" },
    5: { en: "Ch 5: Risk Assessment Approaches", url: "05-chapter-5-risk-assessment-approaches/" },
    6: { en: "Ch 6: Performing Risk Assessment", url: "06-chapter-6-performing-risk-assessment/" },
    7: { en: "Ch 7: Risk Control and Mitigation", url: "07-chapter-7-risk-control-and-mitigation/" },
    9: { en: "Ch 9: Cybersecurity Policies", url: "09-chapter-9-cybersecurity-policies/" },
    10: { en: "Ch 10: Policies Framework: IRP, DRP and BCP", url: "10-chapter-10-policies-framework-irp-drp-and-bcp/" }
  };
  D.chapterUrl = (n) => D.CHAPTERS.base + D.CHAPTERS[n].url;

  /* Risk scoring: score = likelihood x impact (1-25). */
  D.LEVELS = [
    { id: "low", en: "LOW", ar: "منخفض", min: 1, max: 4 },
    { id: "medium", en: "MEDIUM", ar: "متوسط", min: 5, max: 9 },
    { id: "high", en: "HIGH", ar: "مرتفع", min: 10, max: 16 },
    { id: "critical", en: "CRITICAL", ar: "حرج", min: 17, max: 25 }
  ];
  D.level = function (score) {
    if (!score) return null;
    return D.LEVELS.find((l) => score >= l.min && score <= l.max) || null;
  };

  window.HubData = D;
})();
