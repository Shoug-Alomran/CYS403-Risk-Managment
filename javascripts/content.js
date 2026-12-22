/* ==========================================================================
   PROJECT CONTENT — edit this file to fill in the site.

   Every page reads its text from here. Anything left as "" (or 0 for scores)
   is shown on the site as a dashed placeholder telling you what goes there.

   - Long text: use backticks `...` and a blank line between paragraphs.
   - Arabic (optional): any text field can be { en: "...", ar: "..." }
     instead of a plain string; the AR button then shows the Arabic.
   - Lists: copy an entry { ... }, paste it below, and change it.
     Delete entries you do not need.
   - When you are ready to share the site, set showPlaceholders to false:
     empty fields and empty sections are then hidden instead of shown.
   ========================================================================== */
window.PROJECT = {
  settings: {
    showPlaceholders: true,
  },

  /* ------------------------------------------------------------------------
     The project and the team
     ------------------------------------------------------------------------ */
  entity: {
    name: "", // the KSA entity you chose, e.g. "Absher"
    sector: "", // one of: "E-Commerce", "Online Banking", "Payment Gateway",
    // "E-Government", "University Portal", "E-Learning",
    // "Mobile Application", "Online Games", "Social Media"
    website: "", // https://... official site
    tagline: "", // one sentence: what the entity does and who uses it
    description: ``, // a short profile: services, users, scale, why it matters
    services: [], // key digital services in scope, e.g. ["Web portal", "Mobile app"]
  },

  team: [
    { name: "", role: "" }, // role = what this member led, e.g. "Risk management plan"
    { name: "", role: "" },
    { name: "", role: "" },
    { name: "", role: "" },
  ],

  course: {
    institution: "", // university name (optional)
    semester: "", // e.g. "Fall 2026"
    instructor: "", // optional
  },

  /* Downloads shown on the home page and in the header. Put the files in a
     folder such as files/ and link them like "files/report.pdf", or use a
     full https:// link. */
  links: {
    report: "",
    slides: "",
  },

  /* ------------------------------------------------------------------------
     Report text
     ------------------------------------------------------------------------ */
  summary: {
    executive: ``, // Executive summary (home page)
    takeaways: ["", "", ""], // 3 one-line key messages for the home page
    introduction: ``, // Introduction (Findings page)
    conclusion: ``, // Conclusion (home page)
  },

  /* ------------------------------------------------------------------------
     Current security situation (Findings page)
     ------------------------------------------------------------------------ */
  context: {
    // context of the operation
    political: "",
    socioEconomic: "",
    security: "",
    environmental: "",
    natural: "",
  },

  findings: {
    overview: ``, // the state of security at the entity today
    issues: [
      // the major security issues you found
      // severity: "low" | "medium" | "high" | "critical"
      // component: "people" | "procedures" | "data" | "software" | "hardware" | "networks"
      {
        title: "",
        severity: "",
        component: "",
        description: "",
        evidence: "",
        source: "",
      },
      {
        title: "",
        severity: "",
        component: "",
        description: "",
        evidence: "",
        source: "",
      },
      {
        title: "",
        severity: "",
        component: "",
        description: "",
        evidence: "",
        source: "",
      },
    ],
    strengths: ["", ""],
    weaknesses: ["", ""],
  },

  /* ------------------------------------------------------------------------
     Risk management plan (Risk Plan page and the home page heat map)
     likelihood / impact: 1 (lowest) to 5 (highest). Score = likelihood x impact.
     strategy: "avoid" | "transfer" | "mitigate" | "accept"
     residualLikelihood / residualImpact: the scores after the controls.
     ------------------------------------------------------------------------ */
  risks: [
    {
      id: "R-01",
      component: "people",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
    {
      id: "R-02",
      component: "procedures",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
    {
      id: "R-03",
      component: "data",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
    {
      id: "R-04",
      component: "software",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
    {
      id: "R-05",
      component: "hardware",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
    {
      id: "R-06",
      component: "networks",
      title: "",
      threat: "",
      vulnerability: "",
      consequence: "",
      likelihood: 0,
      impact: 0,
      strategy: "",
      controls: [],
      residualLikelihood: 0,
      residualImpact: 0,
      decision: "",
    },
  ],
  riskPlanNotes: ``, // optional: how you scored, what the matrix thresholds mean for the entity

  /* ------------------------------------------------------------------------
     Authentication and data confidentiality (Authentication page)
     rating: "strong" | "adequate" | "weak" | "absent"
     ------------------------------------------------------------------------ */
  authentication: {
    summary: ``,
    login: [
      { technique: "", finding: "", evidence: "", rating: "" },
      { technique: "", finding: "", evidence: "", rating: "" },
    ],
    transactions: [
      { technique: "", finding: "", evidence: "", rating: "" },
      { technique: "", finding: "", evidence: "", rating: "" },
    ],
    confidentiality: [
      { technique: "", finding: "", evidence: "", rating: "" },
      { technique: "", finding: "", evidence: "", rating: "" },
    ],
  },

  /* ------------------------------------------------------------------------
     Security policies and guidelines (Policy page)
     standards: any of "ecc", "sama", "pdpl", "iso", "nist"
     status: "meets" | "partial" | "gap"
     ------------------------------------------------------------------------ */
  policy: {
    summary: ``,
    documents: [
      // the customer-facing policies you reviewed
      { title: "", url: "", notes: "" },
      { title: "", url: "", notes: "" },
    ],
    standards: [],
    assessment: [
      { area: "", guidance: "", requirement: "", status: "", note: "" },
      { area: "", guidance: "", requirement: "", status: "", note: "" },
      { area: "", guidance: "", requirement: "", status: "", note: "" },
    ],
  },

  /* ------------------------------------------------------------------------
     Enhanced security approach and the CIA triad (Approach page)
     cia: any of "C", "I", "A"      priority: "high" | "medium" | "low"
     addresses: the risks or issues this fixes, e.g. "R-01, R-03"
     ------------------------------------------------------------------------ */
  approach: {
    summary: ``,
    measures: [
      { title: "", description: "", addresses: "", cia: [], priority: "" },
      { title: "", description: "", addresses: "", cia: [], priority: "" },
      { title: "", description: "", addresses: "", cia: [], priority: "" },
    ],
    cia: {
      confidentiality: ``,
      integrity: ``,
      availability: ``,
    },
    implementation: {
      // how the plan is put into practice
      options: ``, // mitigation options considered and the one selected
      plan: ``, // implementing the security plan
      resources: ``, // people, budget, tools
      accountability: ``, // who owns which decision
      communication: ``, // how the plan is communicated
      monitoring: ``, // monitoring, review and correction
    },
  },

  /* ------------------------------------------------------------------------
     References (References page) — full APA 7 entry, plus an optional link.
     The report needs 20-30.
     ------------------------------------------------------------------------ */
  references: [
    { apa: "", url: "" },
    { apa: "", url: "" },
    { apa: "", url: "" },
  ],
};
