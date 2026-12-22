/* ==========================================================================
   CYS403 Security Risk Assessment — site shell and helpers
   Builds the header, footer and contents menu, handles theme and AR/EN,
   and gives page scripts the helpers that turn content.js into HTML
   (with dashed placeholders for anything not written yet).
   ========================================================================== */
(function () {
  "use strict";

  const P = window.PROJECT || {};
  const body = document.body;
  const ROOT = body.dataset.root || "";
  const PAGE = body.dataset.page || "home";
  const SHOW = !(P.settings && P.settings.showPlaceholders === false);

  const Site = { P, root: ROOT, page: PAGE, showPlaceholders: SHOW };
  Site.href = (p) => ROOT + p;

  /* ------------------------------------------------------------- escaping */
  Site.esc = (s) =>
    String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  const esc = Site.esc;

  /* Links from content.js: allow http(s) and relative file paths only. */
  Site.safeUrl = (u) => {
    const s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z][a-z0-9+.-]*:/i.test(s) || s.startsWith("//")) return "";
    return s.startsWith("/") ? s : ROOT + s;
  };

  /* ------------------------------------------------------------- language */
  Site.lang = () => (document.documentElement.lang === "ar" ? "ar" : "en");
  Site.t = (en, ar) => (Site.lang() === "ar" && ar ? ar : en);
  /* content.js values may be "text" or { en, ar } */
  Site.T = (v) => {
    if (v == null) return "";
    if (typeof v === "object" && !Array.isArray(v))
      return String((Site.lang() === "ar" && v.ar) || v.en || "");
    return String(v);
  };
  Site.has = (v) => {
    if (Array.isArray(v)) return v.some(Site.has);
    if (typeof v === "number") return v > 0;
    return Site.T(v).trim() !== "";
  };
  Site.tx = (en, ar, tag) =>
    `<${tag || "span"} data-ar-text="${esc(ar || en)}">${esc(en)}</${tag || "span"}>`;

  Site.applyLang = function (root) {
    const ar = Site.lang() === "ar";
    (root || document).querySelectorAll("[data-ar-text]").forEach((el) => {
      // elements with child markup (e.g. a .js-entity span) keep their English HTML
      if (el.dataset.enText === undefined) {
        el.dataset.enText = el.textContent;
        if (el.children.length) el.dataset.enHtml = el.innerHTML;
      }
      if (ar) el.textContent = el.dataset.arText;
      else if (el.dataset.enHtml !== undefined)
        el.innerHTML = el.dataset.enHtml;
      else el.textContent = el.dataset.enText;
    });
    (root || document).querySelectorAll("[data-ar-label]").forEach((el) => {
      if (el.dataset.enLabel === undefined)
        el.dataset.enLabel = el.getAttribute("aria-label") || "";
      el.setAttribute(
        "aria-label",
        ar ? el.dataset.arLabel : el.dataset.enLabel,
      );
    });
  };

  /* --------------------------------------------------------- placeholders */
  /* A dashed "write this" marker, or nothing once placeholders are turned off. */
  Site.ph = (hint, block) =>
    SHOW ? `<span class="ph${block ? " block" : ""}">${esc(hint)}</span>` : "";
  /* One-line text field */
  Site.text = (v, hint) => (Site.has(v) ? esc(Site.T(v)) : Site.ph(hint));
  /* Multi-paragraph text field: blank lines split paragraphs */
  Site.prose = (v, hint) => {
    if (!Site.has(v)) return Site.ph(hint, true);
    return Site.T(v)
      .trim()
      .split(/\n\s*\n/)
      .map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`)
      .join("");
  };
  /* Entries of a list that have something written in any of the given keys */
  Site.filled = (list, keys) =>
    (list || []).filter((it) => keys.some((k) => Site.has(it[k])));
  /* Entries to render: all of them while drafting, only written ones when published */
  Site.visible = (list, keys) => (SHOW ? list || [] : Site.filled(list, keys));
  /* Hide a whole section when it has nothing to show */
  Site.section = (id, ok) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", !ok);
    return ok;
  };
  Site.mount = (sel, html) => {
    const el = typeof sel === "string" ? document.querySelector(sel) : sel;
    if (!el) return null;
    el.innerHTML = html;
    Site.applyLang(el);
    Site.fillEntity(el);
    return el;
  };

  /* --------------------------------------------------------- the entity */
  Site.entity = () => Site.T(P.entity && P.entity.name).trim();
  Site.fillEntity = (root) => {
    const name = Site.entity();
    (root || document).querySelectorAll(".js-entity").forEach((el) => {
      if (name) {
        el.textContent = name;
        el.classList.remove("ph");
      } else {
        el.textContent = SHOW
          ? Site.t("[Entity name]", "[اسم الجهة]")
          : Site.t("the entity", "الجهة");
        el.classList.toggle("ph", SHOW);
      }
    });
  };

  /* ----------------------------------------------------------- reference data */
  Site.COMPONENTS = [
    {
      id: "people",
      en: "People",
      ar: "الأفراد",
      desc: "Employees, customers and third parties: phishing, social engineering, insider misuse.",
    },
    {
      id: "procedures",
      en: "Procedures",
      ar: "الإجراءات",
      desc: "Business and security processes: account recovery, change control, incident response.",
    },
    {
      id: "data",
      en: "Data",
      ar: "البيانات",
      desc: "Personal and financial data in storage, in transit and in processing.",
    },
    {
      id: "software",
      en: "Software",
      ar: "البرمجيات",
      desc: "Web and mobile applications, APIs, third-party libraries and services.",
    },
    {
      id: "hardware",
      en: "Hardware",
      ar: "العتاد",
      desc: "Servers, user devices, data-centre and physical infrastructure.",
    },
    {
      id: "networks",
      en: "Networks",
      ar: "الشبكات",
      desc: "Internet-facing services, connectivity, DNS and network perimeter.",
    },
  ];
  Site.component = (id) =>
    Site.COMPONENTS.find((c) => c.id === String(id || "").toLowerCase()) ||
    null;

  Site.LEVELS = [
    { id: "low", en: "Low", ar: "منخفض", min: 1, max: 4 },
    { id: "medium", en: "Medium", ar: "متوسط", min: 5, max: 9 },
    { id: "high", en: "High", ar: "مرتفع", min: 10, max: 16 },
    { id: "critical", en: "Critical", ar: "حرج", min: 17, max: 25 },
  ];
  Site.level = (score) =>
    score
      ? Site.LEVELS.find((l) => score >= l.min && score <= l.max) || null
      : null;
  Site.levelById = (id) =>
    Site.LEVELS.find((l) => l.id === String(id || "").toLowerCase()) || null;
  Site.lvlTag = (L, extra) =>
    L
      ? `<span class="lvl ${L.id}">${extra ? extra + " · " : ""}${esc(Site.t(L.en, L.ar).toUpperCase())}</span>`
      : "";

  Site.STRATEGIES = [
    {
      id: "avoid",
      en: "Avoid",
      ar: "التجنب",
      desc: "Stop or redesign the activity so the threat can no longer exploit the weakness.",
    },
    {
      id: "transfer",
      en: "Transfer",
      ar: "النقل",
      desc: "Shift the risk to another party, for example through insurance, contracts or outsourcing.",
    },
    {
      id: "mitigate",
      en: "Mitigate",
      ar: "التخفيف",
      desc: "Apply controls that reduce the likelihood of the threat or the size of its impact.",
    },
    {
      id: "accept",
      en: "Accept",
      ar: "القبول",
      desc: "Knowingly keep the risk when the cost of control outweighs the benefit, and monitor it.",
    },
  ];
  Site.strategy = (id) =>
    Site.STRATEGIES.find((s) => s.id === String(id || "").toLowerCase()) ||
    null;

  Site.RATINGS = {
    strong: { en: "Strong", ar: "قوي", cls: "ok" },
    adequate: { en: "Adequate", ar: "مقبول", cls: "info" },
    weak: { en: "Weak", ar: "ضعيف", cls: "warn" },
    absent: { en: "Not in place", ar: "غير متوفر", cls: "bad" },
  };
  Site.STATUS = {
    meets: { en: "Meets", ar: "مستوفى", cls: "ok" },
    partial: { en: "Partial", ar: "جزئي", cls: "warn" },
    gap: { en: "Gap", ar: "فجوة", cls: "bad" },
  };
  Site.badge = (map, key, hint) => {
    const b = map[String(key || "").toLowerCase()];
    return b
      ? `<span class="badge ${b.cls}">${esc(Site.t(b.en, b.ar))}</span>`
      : Site.ph(hint || "rating");
  };

  Site.STANDARDS = [
    {
      id: "ecc",
      short: "NCA ECC",
      en: "NCA Essential Cybersecurity Controls",
      body: "National Cybersecurity Authority, Saudi Arabia",
      scope:
        "Minimum cybersecurity controls for national organisations, across governance, defence, resilience, third-party and cloud security.",
      url: "https://nca.gov.sa",
    },
    {
      id: "sama",
      short: "SAMA CSF",
      en: "SAMA Cyber Security Framework",
      body: "Saudi Central Bank",
      scope:
        "Cybersecurity requirements for banks, insurers, finance companies and payment service providers regulated by SAMA.",
      url: "https://www.sama.gov.sa",
    },
    {
      id: "pdpl",
      short: "PDPL",
      en: "Personal Data Protection Law",
      body: "Saudi Data and AI Authority (SDAIA)",
      scope:
        "How personal data of individuals in Saudi Arabia is collected, used, shared and kept, and the rights of data subjects.",
      url: "https://sdaia.gov.sa",
    },
    {
      id: "iso",
      short: "ISO/IEC 27001",
      en: "ISO/IEC 27001 and 27002",
      body: "ISO and IEC",
      scope:
        "International standard for an information security management system, with reference controls in 27002.",
      url: "https://www.iso.org/standard/27001",
    },
    {
      id: "nist",
      short: "NIST CSF",
      en: "NIST Cybersecurity Framework 2.0",
      body: "U.S. National Institute of Standards and Technology",
      scope:
        "Outcomes organised into six functions: Govern, Identify, Protect, Detect, Respond and Recover.",
      url: "https://www.nist.gov/cyberframework",
    },
  ];

  Site.SECTORS = [
    "E-Commerce",
    "Online Banking",
    "Payment Gateway",
    "E-Government",
    "University Portal",
    "E-Learning",
    "Mobile Application",
    "Online Games",
    "Social Media",
  ];

  /* ------------------------------------------------------------- risk maths */
  const num = (v) => {
    const n = Number(v);
    return n >= 1 && n <= 5 ? Math.round(n) : 0;
  };
  Site.inherent = (r) =>
    num(r.likelihood) && num(r.impact) ? num(r.likelihood) * num(r.impact) : 0;
  Site.residual = (r) =>
    num(r.residualLikelihood) && num(r.residualImpact)
      ? num(r.residualLikelihood) * num(r.residualImpact)
      : 0;
  Site.num = num;
  /* Risks with something written, ordered by inherent score */
  Site.risks = () =>
    Site.filled(P.risks, ["title", "threat", "likelihood"])
      .slice()
      .sort((a, b) => Site.inherent(b) - Site.inherent(a));
  Site.stats = function () {
    const risks = Site.risks();
    const scored = risks.filter((r) => Site.inherent(r));
    const treated = scored.filter((r) => Site.residual(r));
    const before = treated.reduce((s, r) => s + Site.inherent(r), 0);
    const after = treated.reduce((s, r) => s + Site.residual(r), 0);
    return {
      risks: risks.length,
      scored: scored.length,
      highCrit: scored.filter((r) => Site.inherent(r) >= 10).length,
      components: Site.COMPONENTS.filter((c) =>
        risks.some((r) => String(r.component).toLowerCase() === c.id),
      ).length,
      reduction: before ? Math.round((1 - after / before) * 100) : null,
      refs: Site.filled(P.references, ["apa"]).length,
      issues: Site.filled(P.findings && P.findings.issues, ["title"]).length,
    };
  };

  /* ------------------------------------------------------------- heat maps */
  const LVL_VAR = {
    low: "--lvl-low",
    medium: "--lvl-med",
    high: "--lvl-high",
    critical: "--lvl-crit",
  };

  /* Decorative hero version (home): the top four risks, inherent → residual. */
  Site.heroHeatmap = function (list) {
    const W = 600,
      Hh = 500,
      C = 66,
      X0 = 150,
      Y0 = 88;
    const cx = (l) => X0 + (l - 0.5) * C,
      cy = (i) => Y0 + (5 - i + 0.5) * C;
    let svg = `<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">`;
    for (let i = 1; i <= 5; i++)
      for (let l = 1; l <= 5; l++) {
        const L = Site.level(i * l);
        svg += `<rect class="hv-cell" x="${X0 + (l - 1) * C + 3}" y="${Y0 + (5 - i) * C + 3}" width="${C - 6}" height="${C - 6}" rx="8" style="fill:var(${LVL_VAR[L.id]});fill-opacity:${list.length ? ".13" : ".2"}"/>`;
      }
    svg += `<text x="${X0}" y="${Y0 + C * 5 + 30}" style="font:600 11px var(--font-mono);fill:var(--text-3);letter-spacing:.12em">LIKELIHOOD →</text>`;
    svg += `<text transform="translate(${X0 - 22} ${Y0 + C * 2.5}) rotate(-90)" text-anchor="middle" style="font:600 11px var(--font-mono);fill:var(--text-3);letter-spacing:.12em">IMPACT →</text>`;
    const jitter = [
      [0, 0],
      [10, -8],
      [-10, 8],
      [8, 10],
    ];
    const pts = list.map((r, k) => {
      const [jx, jy] = jitter[k];
      const has2 = Site.residual(r);
      return {
        x1: cx(num(r.likelihood)) + jx,
        y1: cy(num(r.impact)) + jy,
        x2: has2 ? cx(num(r.residualLikelihood)) + jx : null,
        y2: has2 ? cy(num(r.residualImpact)) + jy : null,
      };
    });
    pts.forEach((p, k) => {
      if (p.x2 != null)
        svg += `<line class="hv-link${k === 0 ? " main" : ""}" x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}"/>`;
    });
    pts.forEach((p, k) => {
      if (p.x2 != null)
        svg += `<circle class="hv-node-res" cx="${p.x2}" cy="${p.y2}" r="7"/>`;
      if (k === 0)
        svg += `<circle class="hv-halo" cx="${p.x1}" cy="${p.y1}" r="26"/><circle class="hv-ring" cx="${p.x1}" cy="${p.y1}" r="14"/>`;
      svg += `<circle class="hv-node-in" cx="${p.x1}" cy="${p.y1}" r="${k === 0 ? 11 : 8}"/><circle cx="${p.x1}" cy="${p.y1}" r="${k === 0 ? 4 : 3}" fill="#fff"/>`;
    });
    return svg + "</svg>";
  };

  /* Full version (risk plan): every scored risk, numbered, with arrows. */
  Site.heatmap = function (list) {
    const ML = 64,
      MT = 12,
      C = 76,
      W = ML + C * 5 + 12,
      Hh = MT + C * 5 + 52;
    const cx = (l) => ML + (l - 1) * C + C / 2,
      cy = (i) => MT + (5 - i) * C + C / 2;
    let svg = `<svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(Site.t("Risk heat map: likelihood across, impact up. Filled markers are inherent risk, hollow markers are residual risk.", "مصفوفة المخاطر: الاحتمالية أفقيًا والأثر عموديًا."))}">
      <defs><marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="arrow-head"/></marker></defs>`;
    for (let i = 5; i >= 1; i--)
      for (let l = 1; l <= 5; l++) {
        const s = i * l,
          L = Site.level(s);
        svg += `<rect class="cell" x="${ML + (l - 1) * C}" y="${MT + (5 - i) * C}" width="${C}" height="${C}" rx="8" style="fill:var(${LVL_VAR[L.id]});fill-opacity:.34"><title>L${l} × I${i} = ${s} (${L.en})</title></rect>
        <text x="${ML + (l - 1) * C + 6}" y="${MT + (5 - i) * C + 14}" style="font-size:9.5px;opacity:.75">${s}</text>`;
      }
    for (let k = 1; k <= 5; k++) {
      svg += `<text x="${cx(k)}" y="${MT + C * 5 + 18}" text-anchor="middle">${k}</text>`;
      svg += `<text x="${ML - 10}" y="${cy(k) + 4}" text-anchor="end">${k}</text>`;
    }
    svg += `<text x="${ML + C * 2.5}" y="${MT + C * 5 + 40}" text-anchor="middle" style="letter-spacing:.12em">LIKELIHOOD →</text>`;
    svg += `<text transform="translate(16 ${MT + C * 2.5}) rotate(-90)" text-anchor="middle" style="letter-spacing:.12em">IMPACT →</text>`;

    const slots = {};
    const OFF = [
      [0, 0],
      [-20, -18],
      [20, -18],
      [-20, 18],
      [20, 18],
      [0, -22],
      [0, 22],
      [-24, 0],
      [24, 0],
    ];
    const pos = (l, i) => {
      const key = l + "-" + i,
        k = (slots[key] = (slots[key] || 0) + 1);
      const o = OFF[(k - 1) % OFF.length],
        ring = Math.floor((k - 1) / OFF.length) * 6;
      return [cx(l) + o[0] + ring, cy(i) + o[1] + ring];
    };
    const marks = list.map((r) => ({
      r,
      p1: Site.inherent(r) ? pos(num(r.likelihood), num(r.impact)) : null,
      p2: Site.residual(r)
        ? pos(num(r.residualLikelihood), num(r.residualImpact))
        : null,
    }));
    const label = (r) =>
      String(r.id || "")
        .replace(/\D/g, "")
        .slice(-2) || "?";
    marks.forEach((m) => {
      if (!m.p1 || !m.p2) return;
      const [x1, y1] = m.p1,
        [x2, y2] = m.p2,
        d = Math.hypot(x2 - x1, y2 - y1);
      if (d < 22) return;
      const ux = (x2 - x1) / d,
        uy = (y2 - y1) / d;
      svg += `<line class="arrow" x1="${x1 + ux * 10}" y1="${y1 + uy * 10}" x2="${x2 - ux * 11}" y2="${y2 - uy * 11}" marker-end="url(#arrowhead)"/>`;
    });
    marks.forEach((m) => {
      const t = `${m.r.id} ${Site.T(m.r.title)}`;
      if (m.p1)
        svg += `<g class="pt"><title>${esc(t)} (inherent ${Site.inherent(m.r)})</title><circle class="pt-in" cx="${m.p1[0]}" cy="${m.p1[1]}" r="10"/><text class="pt-label" x="${m.p1[0]}" y="${m.p1[1] + 3}" text-anchor="middle">${label(m.r)}</text></g>`;
      if (m.p2)
        svg += `<g class="pt"><title>${esc(t)} (residual ${Site.residual(m.r)})</title><circle class="pt-res" cx="${m.p2[0]}" cy="${m.p2[1]}" r="10"/><text class="pt-label pt-res-label" x="${m.p2[0]}" y="${m.p2[1] + 3}" text-anchor="middle">${label(m.r)}</text></g>`;
    });
    return svg + "</svg>";
  };

  /* ------------------------------------------------------------------ shell */
  const NAV = [
    { id: "home", path: "", en: "Overview", ar: "نظرة عامة" },
    {
      group: "assessment",
      en: "Assessment",
      ar: "التقييم",
      items: [
        {
          id: "findings",
          path: "findings/",
          en: "Current Situation",
          ar: "الوضع الحالي",
          desc: "The entity, its context and the major security issues",
        },
        {
          id: "risk-plan",
          path: "risk-plan/",
          en: "Risk Management Plan",
          ar: "خطة إدارة المخاطر",
          desc: "Risk register, heat map, controls and residual risk",
        },
        {
          id: "authentication",
          path: "authentication/",
          en: "Authentication & Confidentiality",
          ar: "المصادقة والسرية",
          desc: "Login, transaction and data protection techniques",
        },
        {
          id: "policy",
          path: "policy/",
          en: "Security Policies",
          ar: "السياسات الأمنية",
          desc: "Customer guidance measured against standards",
        },
      ],
    },
    {
      id: "approach",
      path: "approach/",
      en: "Enhanced Approach",
      ar: "النهج المحسّن",
      desc: "Proposed measures and the CIA triad",
    },
    { id: "references", path: "references/", en: "References", ar: "المراجع" },
    { id: "about", path: "about/", en: "About", ar: "عن المشروع" },
  ];
  Site.NAV = NAV;
  const ALL = NAV.flatMap((n) => n.items || [n]);
  Site.pageInfo = (id) => ALL.find((p) => p.id === id);

  const ICON = {
    mark: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/><rect x="7.75" y="2" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".7"/><rect x="13.5" y="2" width="4.5" height="4.5" rx="1" fill="#fff"/><rect x="2" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".3"/><rect x="7.75" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/><rect x="13.5" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".7"/><rect x="2" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".2"/><rect x="7.75" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".3"/><rect x="13.5" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  };
  Site.ICON = ICON;

  /* Icons for the content sections (also used on the home page) */
  Site.SECTION_ICON = {
    findings:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v3M11 14h.01"/></svg>',
    "risk-plan":
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    authentication:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2"/></svg>',
    policy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    approach:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/></svg>',
    references:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  };

  function navHTML() {
    const cur = (p) => (p.id === PAGE ? ' aria-current="page"' : "");
    return NAV.map((n) => {
      if (!n.group)
        return `<div class="nav-item"><a class="nav-link${n.id === PAGE ? " active" : ""}" href="${Site.href(n.path)}"${cur(n)} data-ar-text="${n.ar}">${n.en}</a></div>`;
      const active = n.items.some((i) => i.id === PAGE);
      return `<div class="nav-item" data-dd>
        <button type="button" class="nav-link${active ? " active" : ""}" aria-expanded="false" aria-haspopup="true"><span data-ar-text="${n.ar}">${n.en}</span>${ICON.chev}</button>
        <div class="dropdown" role="menu">${n.items
          .map(
            (i) => `<a role="menuitem" href="${Site.href(i.path)}"${cur(i)}>
          <span class="dd-title"><span class="dd-icon">${Site.SECTION_ICON[i.id] || ""}</span><span data-ar-text="${esc(i.ar)}">${esc(i.en)}</span></span>
          <span class="dd-desc">${esc(i.desc)}</span></a>`,
          )
          .join("")}</div></div>`;
    }).join("");
  }

  function mobileHTML() {
    return NAV.map((n) => {
      if (!n.group)
        return `<a href="${Site.href(n.path)}"${n.id === PAGE ? ' aria-current="page"' : ""} data-ar-text="${n.ar}">${n.en}</a>`;
      return (
        `<h4 data-ar-text="${n.ar}">${n.en}</h4>` +
        n.items
          .map(
            (i) =>
              `<a href="${Site.href(i.path)}"${i.id === PAGE ? ' aria-current="page"' : ""} data-ar-text="${esc(i.ar)}">${esc(i.en)}</a>`,
          )
          .join("") +
        "<h4></h4>"
      );
    }).join("");
  }

  function buildShell() {
    const content = document.getElementById("content");
    const report = Site.safeUrl(P.links && P.links.report);
    const entity = Site.entity();

    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `<div class="header-inner">
      <a class="logo" href="${Site.href("")}" aria-label="Home"><span class="logo-mark">${ICON.mark}</span><span class="logo-text">CYS403<span class="logo-sub" data-ar-text="تقييم المخاطر">Risk Assessment</span></span></a>
      <nav class="main-nav" aria-label="Primary">${navHTML()}</nav>
      <div class="header-actions">
        <button type="button" class="icon-btn" id="theme-toggle" aria-pressed="false"></button>
        <button type="button" class="icon-btn" id="lang-toggle" lang="ar">AR</button>
        ${
          report
            ? `<a class="btn primary sm hide-md" href="${esc(report)}" target="_blank" rel="noopener" data-ar-text="اقرأ التقرير">Read the Report</a>`
            : `<a class="btn primary sm hide-md" href="${Site.href("risk-plan/")}" data-ar-text="خطة المخاطر">View Risk Plan</a>`
        }
        <button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-panel" aria-label="Menu">${ICON.menu}</button>
      </div></div>`;

    const mobile = document.createElement("div");
    mobile.className = "mobile-panel";
    mobile.id = "mobile-panel";
    mobile.innerHTML = mobileHTML();

    const members = Site.filled(P.team, ["name"]).map((m) => Site.T(m.name));
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    const link = (p) =>
      `<li><a href="${Site.href(p.path)}" data-ar-text="${esc(p.ar)}">${esc(p.en)}</a></li>`;
    const slides = Site.safeUrl(P.links && P.links.slides);
    footer.innerHTML = `<div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="logo" href="${Site.href("")}"><span class="logo-mark">${ICON.mark}</span>CYS403</a>
          <p class="footer-blurb" data-ar-text="تقييم المخاطر الأمنية وخطة إدارة المخاطر ونهج أمني محسّن لجهة سعودية، ضمن مشروع مقرر إدارة المخاطر الأمنية والحوكمة والرقابة.">A security risk assessment, risk management plan and enhanced security approach for <span class="js-entity"></span>, prepared for the Security Risk Management, Governance and Control course.</p>
        </div>
        <div><h4 data-ar-text="التقييم">Assessment</h4><ul>${NAV[1].items.map(link).join("")}</ul></div>
        <div><h4 data-ar-text="الحل">Solution</h4><ul>${link(Site.pageInfo("approach"))}${link(Site.pageInfo("references"))}</ul></div>
        <div><h4 data-ar-text="المشروع">Project</h4><ul>${link(Site.pageInfo("about"))}
          <li><a href="${Site.href("about/#team")}" data-ar-text="الفريق">The team</a></li>
          ${report ? `<li><a href="${esc(report)}" target="_blank" rel="noopener" data-ar-text="التقرير (PDF)">Report</a></li>` : ""}
          ${slides ? `<li><a href="${esc(slides)}" target="_blank" rel="noopener" data-ar-text="العرض التقديمي">Slides</a></li>` : ""}</ul></div>
      </div>
      <p class="footer-disclaimer" data-ar-text="مشروع أكاديمي مبني على معلومات منشورة للعامة وملاحظة غير تدخلية فقط. لم يتم اختبار أي نظام، والمشروع غير تابع للجهة المذكورة ولا معتمد منها.">Academic project based only on publicly available information and passive observation. No systems were tested, and the project is not affiliated with or endorsed by the entity assessed.</p>
      <div class="footer-bottom">
        <label><span data-ar-text="اللغة">Language</span>
          <select id="lang-select" aria-label="Language"><option value="en">English</option><option value="ar">العربية</option></select></label>
        <span>© ${new Date().getFullYear()} ${members.length ? esc(members.join(" · ")) : "CYS403 Project Group"}</span>
        <span>CYS403 · Security Risk Management, Governance and Control</span>
      </div></div>`;

    content.parentNode.insertBefore(header, content);
    content.parentNode.insertBefore(mobile, content);
    content.after(footer);

    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#content";
    skip.textContent = "Skip to content";
    skip.dataset.arText = "انتقل إلى المحتوى";
    body.insertBefore(skip, header);

    const floating = document.createElement("div");
    floating.className = "floating";
    floating.innerHTML = `<button type="button" class="fab" id="toc-btn" aria-expanded="false" aria-controls="toc-panel">${ICON.list}<span class="fab-label" data-ar-text="المحتويات">Contents</span></button>`;
    body.appendChild(floating);
    const toc = document.createElement("nav");
    toc.className = "toc-panel";
    toc.id = "toc-panel";
    toc.setAttribute("aria-label", "On this page");
    body.appendChild(toc);

    if (SHOW && !document.querySelector(".draft-bar")) {
      const bar = document.createElement("div");
      bar.className = "draft-bar";
      bar.innerHTML = `<span class="ph-key"></span><span>Draft view: dashed boxes are placeholders. Fill them in <code>javascripts/content.js</code>, then set <code>showPlaceholders: false</code> to hide anything left empty.</span>`;
      header.after(bar);
    }

    const info = Site.pageInfo(PAGE);
    const site = (entity ? entity + " " : "") + "Security Risk Assessment";
    document.title =
      PAGE === "home" ? `${site} | CYS403` : `${info ? info.en : ""} | ${site}`;
  }

  function buildTOC() {
    const panel = document.getElementById("toc-panel");
    const heads = Array.from(
      document.querySelectorAll(
        "#content .section:not(.hidden) > h2, #content .section:not(.hidden) .section-head h2",
      ),
    );
    const fab = document.querySelector(".floating");
    if (heads.length < 2) {
      fab.classList.add("hidden");
      return;
    }
    fab.classList.remove("hidden");
    panel.innerHTML =
      `<div class="toc-head" data-ar-text="في هذه الصفحة">On this page</div>` +
      heads
        .map((h, i) => {
          const sec = h.closest(".section");
          if (!sec.id) sec.id = "sec-" + (i + 1);
          return `<a href="#${sec.id}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(h.textContent)}</a>`;
        })
        .join("");
    Site.applyLang(panel);
  }

  function updateToolLabels() {
    const light = document.documentElement.dataset.theme === "light";
    const tt = document.getElementById("theme-toggle");
    tt.innerHTML = light ? ICON.moon : ICON.sun;
    tt.setAttribute("aria-pressed", String(light));
    tt.setAttribute(
      "aria-label",
      light
        ? Site.t("Switch to dark mode", "الوضع الداكن")
        : Site.t("Switch to light mode", "الوضع الفاتح"),
    );
    tt.title = tt.getAttribute("aria-label");
    const ar = Site.lang() === "ar";
    const lg = document.getElementById("lang-toggle");
    lg.textContent = ar ? "EN" : "AR";
    lg.setAttribute("lang", ar ? "en" : "ar");
    lg.setAttribute(
      "aria-label",
      ar ? "Switch to English" : "التبديل إلى العربية",
    );
    document.getElementById("lang-select").value = ar ? "ar" : "en";
  }

  function setLang(lang) {
    try {
      localStorage.setItem("shoug-lang", lang);
    } catch (e) {
      /* private mode */
    }
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    Site.applyLang(document);
    Site.fillEntity(document);
    updateToolLabels();
    document.dispatchEvent(new CustomEvent("site:lang"));
    setTimeout(buildTOC, 0);
  }

  function wire() {
    const html = document.documentElement;

    const items = Array.from(document.querySelectorAll("[data-dd]"));
    const closeAll = (except) =>
      items.forEach((it) => {
        if (it === except) return;
        it.classList.remove("open");
        it.querySelector("[aria-expanded]").setAttribute(
          "aria-expanded",
          "false",
        );
      });
    items.forEach((it) => {
      const btn = it.querySelector("[aria-expanded]");
      const links = () => Array.from(it.querySelectorAll(".dropdown a"));
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !it.classList.contains("open");
        closeAll(it);
        it.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          closeAll(it);
          it.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
          links()[0].focus();
        }
      });
      it.querySelector(".dropdown").addEventListener("keydown", (e) => {
        const l = links(),
          i = l.indexOf(document.activeElement);
        if (e.key === "ArrowDown") {
          e.preventDefault();
          l[(i + 1) % l.length].focus();
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          l[(i - 1 + l.length) % l.length].focus();
        }
        if (e.key === "Escape") {
          closeAll();
          btn.focus();
        }
      });
      it.addEventListener("focusout", (e) => {
        if (!it.contains(e.relatedTarget)) {
          it.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-dd]")) closeAll();
    });

    const mt = document.getElementById("menu-toggle"),
      mp = document.getElementById("mobile-panel");
    mt.addEventListener("click", () => {
      const open = !mp.classList.contains("open");
      mp.classList.toggle("open", open);
      mt.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    const tb = document.getElementById("toc-btn"),
      tp = document.getElementById("toc-panel");
    const closeToc = () => {
      tp.classList.remove("open");
      tb.setAttribute("aria-expanded", "false");
    };
    tb.addEventListener("click", () => {
      const open = !tp.classList.contains("open");
      tp.classList.toggle("open", open);
      tb.setAttribute("aria-expanded", String(open));
      if (open) {
        const a = tp.querySelector("a");
        if (a) a.focus();
      }
    });
    tp.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeToc();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (tp.classList.contains("open")) {
        closeToc();
        tb.focus();
      }
      if (mp.classList.contains("open")) {
        mt.click();
        mt.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (
        tp.classList.contains("open") &&
        !e.target.closest("#toc-panel, #toc-btn")
      )
        closeToc();
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next = html.dataset.theme === "light" ? "dark" : "light";
      html.dataset.theme = next;
      html.style.backgroundColor = next === "light" ? "#fafafa" : "#09090b";
      try {
        localStorage.setItem("shoug-theme", next);
      } catch (e) {
        /* private mode */
      }
      updateToolLabels();
    });
    document
      .getElementById("lang-toggle")
      .addEventListener("click", () =>
        setLang(Site.lang() === "ar" ? "en" : "ar"),
      );
    document
      .getElementById("lang-select")
      .addEventListener("change", (e) => setLang(e.target.value));
  }

  /* ------------------------------------------------------------------ init */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    document.documentElement.classList.add("reduce-motion");

  buildShell();
  wire();
  updateToolLabels();
  Site.applyLang(document);
  Site.fillEntity(document);
  Site.buildTOC = buildTOC;
  window.addEventListener("load", buildTOC);

  window.Site = Site;
})();
