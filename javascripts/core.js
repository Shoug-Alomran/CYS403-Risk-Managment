/* ==========================================================================
   CYS403 Project Prep Hub — core
   Shell (header, sidebar, top bar, footer), theme/palette, AR/EN,
   localStorage state, export/import, helpers. No dependencies.
   ========================================================================== */
(function () {
  "use strict";

  const STORE_KEY = "cys403-hub-v1";
  const D = window.HubData;
  const body = document.body;
  const ROOT = body.dataset.root || "";
  const PAGE = body.dataset.page || "home";

  /* ---------------------------------------------------------------- state */
  const DEFAULT_STATE = () => ({
    meta: { deadline: "", presentation: "", seeded: false },
    company: { candidates: [], locked: null },
    rubric: { report: {}, pres: {} },
    report: { sections: {}, format: {}, submit: {} },
    risks: [],
    auth: {},
    policy: { items: {}, verified: {} },
    proposals: [],
    refs: [],
    pres: { slides: null, rehearsals: [], cards: {} },
    quiz: { best: 0, last: null },
    team: { members: ["", "", "", ""], roles: ["", "", "", ""], assign: {}, tasks: {} }
  });

  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }

  function deepMerge(target, src) {
    if (Array.isArray(src)) {
      if (Array.isArray(target) && src.every((x) => isObj(x) && x.id) && target.every((x) => isObj(x) && x.id)) {
        const map = new Map(target.map((x) => [x.id, x]));
        src.forEach((x) => map.set(x.id, Object.assign({}, map.get(x.id) || {}, x)));
        return Array.from(map.values());
      }
      return src.slice();
    }
    if (isObj(src)) {
      const out = isObj(target) ? Object.assign({}, target) : {};
      Object.keys(src).forEach((k) => { out[k] = deepMerge(out[k], src[k]); });
      return out;
    }
    return src === undefined ? target : src;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return DEFAULT_STATE();
      return deepMerge(DEFAULT_STATE(), JSON.parse(raw));
    } catch (e) {
      console.warn("Could not read saved progress", e);
      return DEFAULT_STATE();
    }
  }

  const Hub = {};
  Hub.D = D;
  Hub.root = ROOT;
  Hub.page = PAGE;
  Hub.state = load();

  Hub.save = function () {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(Hub.state));
    } catch (e) {
      Hub.toast("Could not save: storage is full or blocked");
    }
    document.dispatchEvent(new CustomEvent("hub:change"));
  };

  Hub.uid = (p) => (p || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  Hub.esc = function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  Hub.safeUrl = function (u) {
    const s = String(u || "").trim();
    return /^https?:\/\//i.test(s) ? s : "";
  };

  /* ----------------------------------------------------------- language */
  Hub.lang = () => document.documentElement.lang === "ar" ? "ar" : "en";
  Hub.t = (en, ar) => (Hub.lang() === "ar" && ar ? ar : en);
  /* Translatable span for dynamic templates. */
  Hub.tx = (en, ar, tag) => {
    const t = tag || "span";
    return `<${t} data-ar-text="${Hub.esc(ar || en)}">${Hub.esc(en)}</${t}>`;
  };

  Hub.applyLang = function (root) {
    const ar = Hub.lang() === "ar";
    (root || document).querySelectorAll("[data-ar-text]").forEach((el) => {
      if (el.dataset.enText === undefined) el.dataset.enText = el.textContent;
      el.textContent = ar ? el.dataset.arText : el.dataset.enText;
    });
    (root || document).querySelectorAll("[data-ar-placeholder]").forEach((el) => {
      if (el.dataset.enPlaceholder === undefined) el.dataset.enPlaceholder = el.getAttribute("placeholder") || "";
      el.setAttribute("placeholder", ar ? el.dataset.arPlaceholder : el.dataset.enPlaceholder);
    });
    (root || document).querySelectorAll("[data-ar-label]").forEach((el) => {
      if (el.dataset.enLabel === undefined) el.dataset.enLabel = el.getAttribute("aria-label") || "";
      el.setAttribute("aria-label", ar ? el.dataset.arLabel : el.dataset.enLabel);
    });
  };

  function setLang(lang) {
    localStorage.setItem("shoug-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    Hub.applyLang(document);
    Hub.fillCompany(document);
    updateToolLabels();
    document.dispatchEvent(new CustomEvent("hub:lang"));
  }

  /* --------------------------------------------------- members / company */
  Hub.members = function () {
    return Hub.state.team.members.map((n, i) => (n && n.trim()) || Hub.t("Member " + (i + 1), "العضو " + (i + 1)));
  };

  Hub.memberOptions = function (selected, allowNone) {
    const none = allowNone === false ? "" :
      `<option value="">${Hub.esc(Hub.t("-- owner --", "-- المسؤول --"))}</option>`;
    return none + Hub.members().map((m, i) =>
      `<option value="${i}"${String(selected) === String(i) ? " selected" : ""}>${Hub.esc(m)}</option>`).join("");
  };

  Hub.memberName = (i) => (i === "" || i == null ? "" : Hub.members()[Number(i)] || "");

  Hub.companyName = function () {
    const c = Hub.state.company;
    if (!c.locked) return null;
    const cand = c.candidates.find((x) => x.id === c.locked);
    return cand ? cand.name : null;
  };

  Hub.fillCompany = function (root) {
    const name = Hub.companyName();
    (root || document).querySelectorAll(".js-company").forEach((el) => {
      el.textContent = name || Hub.t("[YOUR COMPANY]", "[شركتكم]");
      el.classList.toggle("muted", !name);
    });
  };

  /* Render helper: inject HTML, translate, fill placeholders. */
  Hub.mount = function (el, html) {
    if (typeof el === "string") el = document.querySelector(el);
    if (!el) return null;
    el.innerHTML = html;
    Hub.applyLang(el);
    Hub.fillCompany(el);
    return el;
  };

  Hub.selectOptions = function (list, selected) {
    return list.map((o) =>
      `<option value="${Hub.esc(o.v)}"${String(selected) === String(o.v) ? " selected" : ""}>${Hub.esc(Hub.t(o.en, o.ar))}</option>`).join("");
  };

  /* ---------------------------------------------------------------- toast */
  let toastTimer;
  Hub.toast = function (msg) {
    const el = document.getElementById("hub-toast");
    if (!el) return;
    el.textContent = "> " + msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  };

  /* ------------------------------------------------------ files / export */
  Hub.download = function (filename, content, type) {
    const blob = new Blob([content], { type: type || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  Hub.csv = function (rows) {
    const cell = (v) => {
      let s = String(v == null ? "" : v);
      if (/^[=+\-@]/.test(s)) s = "'" + s; // avoid spreadsheet formula injection
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    return "﻿" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
  };

  Hub.stamp = () => new Date().toISOString().slice(0, 10);

  Hub.exportJSON = function () {
    const payload = {
      app: "cys403-project-prep-hub",
      version: 1,
      exported: new Date().toISOString(),
      data: Hub.state
    };
    Hub.download(`cys403-progress-${Hub.stamp()}.json`, JSON.stringify(payload, null, 2), "application/json");
    Hub.toast(Hub.t("Progress exported", "تم تصدير التقدم"));
  };

  let pendingImport = null;
  Hub.importJSON = function () {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json,.json";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const data = parsed && parsed.data ? parsed.data : parsed;
          if (!isObj(data) || !("risks" in data || "company" in data || "team" in data)) throw new Error("bad");
          pendingImport = data;
          const dlg = document.getElementById("import-dialog");
          dlg.querySelector(".import-meta").textContent =
            `${file.name} · ${(data.risks || []).length} risks · ${(data.refs || []).length} references` +
            (parsed.exported ? ` · exported ${parsed.exported.slice(0, 16).replace("T", " ")}` : "");
          dlg.showModal();
        } catch (e) {
          Hub.toast(Hub.t("That file is not a valid progress export", "الملف ليس ملف تصدير صالح"));
        }
      };
      reader.readAsText(file);
    });
    input.click();
  };

  function finishImport(mode) {
    if (!pendingImport) return;
    Hub.state = mode === "replace"
      ? deepMerge(DEFAULT_STATE(), pendingImport)
      : deepMerge(Hub.state, pendingImport);
    pendingImport = null;
    Hub.save();
    Hub.toast(mode === "replace" ? "Progress replaced from file" : "Progress merged from file");
    setTimeout(() => location.reload(), 500);
  }

  Hub.resetAll = function () {
    if (!confirm(Hub.t("Erase ALL saved progress in this browser? Export first if you need a backup.",
      "هل تريد مسح كل التقدم المحفوظ في هذا المتصفح؟ صدّر نسخة احتياطية أولاً."))) return;
    localStorage.removeItem(STORE_KEY);
    location.reload();
  };

  /* ------------------------------------------------------------- progress */
  Hub.progress = function () {
    const s = Hub.state;
    const pct = (a, b) => (b ? Math.min(1, a / b) : 0);
    const areas = [];

    areas.push({ id: "company", en: "Company", ar: "الشركة", href: "company/", v: s.company.locked ? 1 : 0 });

    const secDone = D.REPORT_SECTIONS.filter((x) => s.report.sections[x.id] && s.report.sections[x.id].done).length;
    areas.push({ id: "report", en: "Report sections", ar: "أقسام التقرير", href: "report/", v: pct(secDone, D.REPORT_SECTIONS.length) });

    const fmtTotal = D.FORMAT_CHECKLIST.length + D.SUBMISSION_CHECKLIST.length;
    const fmtDone = D.FORMAT_CHECKLIST.filter((x) => s.report.format[x.id]).length +
      D.SUBMISSION_CHECKLIST.filter((x) => s.report.submit[x.id]).length;
    areas.push({ id: "format", en: "Format & submit", ar: "التنسيق والتسليم", href: "report/#formatting", v: pct(fmtDone, fmtTotal) });

    const real = s.risks.filter((r) => !r.example);
    const covered = D.COMPONENTS.filter((c) => real.some((r) => r.component === c.id)).length;
    const treated = real.filter((r) => r.strategy && r.rImpact && r.rLikelihood).length;
    areas.push({ id: "risk", en: "Risk plan", ar: "خطة المخاطر", href: "risk-plan/",
      v: (pct(covered, 6) + (real.length ? pct(treated, real.length) : 0)) / 2 });

    const authItems = D.AUTH_GROUPS.flatMap((g) => g.items);
    const authDone = authItems.filter((i) => s.auth[i.id] && s.auth[i.id].strength).length;
    areas.push({ id: "auth", en: "Auth & confidentiality", ar: "المصادقة والسرية", href: "auth-evaluator/", v: pct(authDone, authItems.length) });

    const polDone = D.POLICY_ITEMS.filter((i) => s.policy.items[i.id] && s.policy.items[i.id].found).length;
    areas.push({ id: "policy", en: "Policy analysis", ar: "تحليل السياسات", href: "policy/", v: pct(polDone, D.POLICY_ITEMS.length) });

    const cia = ["c", "i", "a"].filter((k) => s.proposals.some((p) => p.cia && p.cia[k])).length;
    areas.push({ id: "enhanced", en: "Enhanced & CIA", ar: "النهج المحسّن", href: "enhanced/",
      v: (pct(s.proposals.length, 3) + pct(cia, 3)) / 2 });

    const cited = s.refs.filter((r) => r.cited).length;
    areas.push({ id: "refs", en: "References cited", ar: "المراجع المستشهد بها", href: "references/", v: pct(cited, 20) });

    const slides = s.pres.slides || D.DEFAULT_SLIDES;
    const spk = slides.filter((x) => x.speaker !== undefined && x.speaker !== "").length;
    areas.push({ id: "pres", en: "Presentation", ar: "العرض", href: "presentation/",
      v: (pct(spk, slides.length) + pct(s.pres.rehearsals.length, 2)) / 2 });

    const tasks = D.TIMELINE.flatMap((w) => w.tasks);
    areas.push({ id: "timeline", en: "Timeline tasks", ar: "مهام الجدول", href: "team/#timeline",
      v: pct(tasks.filter((t) => s.team.tasks[t.id]).length, tasks.length) });

    const rubAll = D.REPORT_RUBRIC.map((r) => s.rubric.report[r.id]).concat(D.PRES_RUBRIC.map((r) => s.rubric.pres[r.id]));
    areas.push({ id: "rubric", en: "Rubric criteria done", ar: "معايير مكتملة", href: "rubric/",
      v: pct(rubAll.filter((x) => x && x.status === "done").length, rubAll.length) });

    const overall = areas.reduce((a, b) => a + b.v, 0) / areas.length;
    return { overall, areas };
  };

  /* --------------------------------------------------------------- shell */
  const NAV = [
    { id: "home", path: "", idx: "00", file: "OVERVIEW", en: "Overview", ar: "نظرة عامة" },
    { group: "plan", label: "PLAN/", ar: "التخطيط/", items: [
      { id: "company", path: "company/", idx: "01", file: "CHOOSE_COMPANY", en: "Choose a Company", ar: "اختيار الشركة" },
      { id: "rubric", path: "rubric/", idx: "02", file: "RUBRIC_TRACKER", en: "Rubric Tracker", ar: "متتبع معايير التقييم" },
      { id: "team", path: "team/", idx: "03", file: "TEAM_TIMELINE", en: "Team & Timeline", ar: "الفريق والجدول الزمني" }
    ] },
    { group: "build", label: "BUILD/", ar: "البناء/", items: [
      { id: "report", path: "report/", idx: "04", file: "REPORT_BUILDER", en: "Report Builder", ar: "بناء التقرير" },
      { id: "risk-plan", path: "risk-plan/", idx: "05", file: "RISK_PLAN", en: "Risk Plan Workbench", ar: "منصة خطة المخاطر" },
      { id: "auth", path: "auth-evaluator/", idx: "06", file: "AUTH_EVALUATOR", en: "Auth & Confidentiality", ar: "المصادقة والسرية" },
      { id: "policy", path: "policy/", idx: "07", file: "POLICY_STANDARDS", en: "Policy & Standards", ar: "السياسات والمعايير" },
      { id: "enhanced", path: "enhanced/", idx: "08", file: "ENHANCED_CIA", en: "Enhanced Approach & CIA", ar: "النهج المحسّن و CIA" },
      { id: "references", path: "references/", idx: "09", file: "REFERENCES", en: "References Manager", ar: "إدارة المراجع" }
    ] },
    { group: "present", label: "PRESENT/", ar: "العرض/", items: [
      { id: "presentation", path: "presentation/", idx: "10", file: "PRESENTATION", en: "Presentation Prep", ar: "التحضير للعرض" },
      { id: "concepts", path: "concepts/", idx: "11", file: "CONCEPT_REVIEW", en: "Concept Review", ar: "مراجعة المفاهيم" }
    ] }
  ];
  Hub.NAV = NAV;
  Hub.href = (p) => ROOT + p;

  const PALETTES = [
    { id: "original", en: "Cyber original", ar: "الأصلي", c: ["#ff2a4b", "#b829ea", "#c940f5"] },
    { id: "ocean", en: "Ocean cyber", ar: "المحيط", c: ["#42e8d4", "#3698ff", "#63c9ff"] },
    { id: "forest", en: "Forest cyber", ar: "الغابة", c: ["#c9f04b", "#38bf78", "#79ed9e"] },
    { id: "ember", en: "Ember cyber", ar: "الجمر", c: ["#ff426e", "#ff7a32", "#ffad58"] },
    { id: "solar", en: "Solar cyber", ar: "الشمس", c: ["#ff7b22", "#d9a900", "#ffdc55"] }
  ];

  function treeHTML() {
    const collapsed = JSON.parse(localStorage.getItem("cys403-tree") || "{}");
    const link = (p) => `<li><a href="${Hub.href(p.path)}"${p.id === PAGE ? ' aria-current="page"' : ""}>` +
      `<span class="idx">${p.idx}</span><span data-ar-text="${Hub.esc(p.ar)}">${p.file}</span></a></li>`;
    let html = "";
    NAV.forEach((n) => {
      if (!n.group) { html += link(n); return; }
      const isOpen = !collapsed[n.group] || n.items.some((i) => i.id === PAGE);
      html += `<li class="${isOpen ? "" : "collapsed"}" data-group="${n.group}">` +
        `<button type="button" class="tree-toggle" aria-expanded="${isOpen}">` +
        `<span class="br">${isOpen ? "[-]" : "[+]"}</span> <span data-ar-text="${Hub.esc(n.ar)}">${n.label}</span></button>` +
        `<ul>${n.items.map(link).join("")}</ul></li>`;
    });
    return `<ul class="tree" role="list">
      <li data-group="root"><button type="button" class="tree-toggle" aria-expanded="true"><span class="br">[-]</span> CYS403_PROJECT/</button>
      <ul>${html}</ul></li></ul>`;
  }

  function crumbHTML() {
    const parts = [
      { en: "Academics", ar: "الأكاديميات", href: "https://shoug-tech.com/academics/" },
      { en: "Cybersecurity", ar: "الأمن السيبراني", href: "https://shoug-tech.com/academics/cybersecurity/" },
      { en: "CYS403", ar: "CYS403", href: "https://shoug-tech.com/academics/cybersecurity/cys403/" },
      { en: "Project", ar: "المشروع", href: Hub.href("") }
    ];
    const cur = body.dataset.crumb;
    let html = parts.map((p) => `<a href="${p.href}" data-ar-text="${p.ar}">${p.en}</a><span class="sep" aria-hidden="true">/</span>`).join("");
    if (cur) html += `<span aria-current="page" data-ar-text="${Hub.esc(body.dataset.crumbAr || cur)}">${Hub.esc(cur)}</span>`;
    else html = html.replace(/<span class="sep" aria-hidden="true">\/<\/span>$/, "");
    return html;
  }

  function buildShell() {
    const content = document.getElementById("content");
    const page = NAV.flatMap((n) => n.items || [n]).find((p) => p.id === PAGE);

    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `
      <button type="button" class="icon-btn menu-toggle" id="dir-toggle-m" aria-controls="sidebar" aria-expanded="false" data-ar-label="فتح الدليل" aria-label="Open directory">DIR</button>
      <a class="logo" href="https://shoug-tech.com/" aria-label="SHOUG.TECH home">SHOUG<span>.</span>TECH</a>
      <nav class="site-nav" aria-label="Primary">
        <a href="${Hub.href("")}"${PAGE === "home" ? ' aria-current="page"' : ""} data-ar-text="نظرة عامة">Overview</a>
        <a href="${Hub.href("risk-plan/")}"${PAGE === "risk-plan" ? ' aria-current="page"' : ""} data-ar-text="خطة المخاطر">Risk Plan</a>
        <a href="${Hub.href("report/")}"${PAGE === "report" ? ' aria-current="page"' : ""} data-ar-text="التقرير">Report</a>
        <a href="${Hub.href("presentation/")}"${PAGE === "presentation" ? ' aria-current="page"' : ""} data-ar-text="العرض">Presentation</a>
        <a href="https://shoug-tech.com/academics/cybersecurity/cys403/" data-ar-text="صفحة المقرر ↗">Course ↗</a>
      </nav>
      <div class="header-tools">
        <button type="button" class="tool-btn" id="dir-toggle" aria-controls="sidebar" aria-expanded="true" title="Toggle directory"><span aria-hidden="true">≡</span><span class="tool-label">Dir</span></button>
        <button type="button" class="tool-btn" id="theme-toggle" aria-pressed="false"><span aria-hidden="true">◐</span><span class="tool-label" id="theme-label">Light</span></button>
        <button type="button" class="tool-btn" id="palette-btn" aria-haspopup="true" aria-expanded="false" aria-controls="palette-menu"><span class="swatch" aria-hidden="true"><i style="background:var(--brand)"></i><i style="background:var(--accent)"></i></span><span class="tool-label" data-ar-text="السمة">Theme</span></button>
        <div class="palette-menu" id="palette-menu" role="menu" aria-label="Colour palette">
          <div class="menu-label" data-ar-text="لوحة الألوان">Palette</div>
          ${PALETTES.map((p) => `<button type="button" role="menuitemradio" data-palette="${p.id}" aria-checked="false"><span class="swatch" aria-hidden="true">${p.c.map((c) => `<i style="background:${c}"></i>`).join("")}</span><span data-ar-text="${p.ar}">${p.en}</span></button>`).join("")}
        </div>
        <button type="button" class="tool-btn" id="lang-toggle" lang="ar" aria-label="Switch language">AR</button>
      </div>`;

    const sidebar = document.createElement("aside");
    sidebar.className = "sidebar";
    sidebar.id = "sidebar";
    sidebar.setAttribute("aria-label", "Project directory");
    sidebar.innerHTML = `
      <div class="sidebar-title"><span>SYSTEM_DIRECTORY</span><button type="button" id="dir-close" aria-label="Collapse directory" title="Collapse">&lt;</button></div>
      <nav aria-label="Project pages">${treeHTML()}</nav>
      <div class="sidebar-section">
        <span class="label" data-ar-text="الهدف">TARGET</span>
        <div class="sidebar-company small"><span class="mono muted">ENTITY:</span> <b class="js-company"></b></div>
      </div>
      <div class="sidebar-section">
        <span class="label" data-ar-text="مزامنة البيانات">DATA_SYNC</span>
        <div class="btn-col">
          <button type="button" class="btn sm" data-action="export" data-ar-text="تصدير JSON">Export JSON</button>
          <button type="button" class="btn sm" data-action="import" data-ar-text="استيراد JSON">Import JSON</button>
          <button type="button" class="btn sm ghost danger" data-action="reset" data-ar-text="مسح كل شيء">Reset all</button>
        </div>
      </div>`;

    const backdrop = document.createElement("div");
    backdrop.className = "sidebar-backdrop";

    const main = document.createElement("div");
    main.className = "main";
    const topbar = document.createElement("div");
    topbar.className = "topbar";
    topbar.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">${crumbHTML()}</nav>
      <div class="topbar-chips">
        <a class="chip" id="countdown-chip" href="${Hub.href("#deadlines")}" title="Submission deadline (Week 12)"><span data-ar-text="الموعد النهائي">DEADLINE</span> <b id="countdown">--</b></a>
        <span class="chip" aria-live="off"><span class="pulse" aria-hidden="true"></span>SYS_TIME <b id="sys-time">[ -- -- -- ]</b></span>
      </div>`;

    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `
      <div class="footer-grid">
        <div>
          <a class="logo" href="https://shoug-tech.com/">SHOUG<span>.</span>TECH</a>
          <p class="small" style="margin-top:.75rem" data-ar-text="مركز التحضير لمشروع CYS403: أداة تخطيط ومتابعة لمجموعتنا. نص التقرير يجب أن يكون من عملنا الخاص.">CYS403 Project Prep Hub: a planning and tracking tool for our group. The report text itself must be our own work.</p>
        </div>
        <div><h4 data-ar-text="تصفح">Navigate</h4><ul>
          <li><a href="${Hub.href("")}" data-ar-text="نظرة عامة">Overview</a></li>
          <li><a href="${Hub.href("risk-plan/")}" data-ar-text="خطة المخاطر">Risk Plan</a></li>
          <li><a href="${Hub.href("report/")}" data-ar-text="بناء التقرير">Report Builder</a></li>
          <li><a href="${Hub.href("presentation/")}" data-ar-text="العرض">Presentation</a></li>
        </ul></div>
        <div><h4 data-ar-text="تواصل">Connect</h4><ul>
          <li><a href="https://shoug-tech.com/">SHOUG.TECH</a></li>
          <li><a href="https://shoug-tech.com/academics/cybersecurity/cys403/" data-ar-text="صفحة المقرر CYS403">CYS403 course page</a></li>
          <li><a href="${D.CHAPTERS.base}" data-ar-text="شرح الشرائح">Slide breakdowns</a></li>
          <li><a href="https://github.com/Shoug-Alomran/shoug-tech">GitHub</a></li>
        </ul></div>
        <div><h4 data-ar-text="النظام">System</h4><ul>
          <li><span class="status-ok"><span class="pulse" aria-hidden="true"></span><span data-ar-text="حالة النظام: يعمل">System Status: Operational</span></span></li>
          <li class="small muted mono" data-ar-text="التخزين: المتصفح المحلي">Storage: localStorage</li>
          <li class="small muted mono" data-ar-text="بدون خادم">Backend: none</li>
        </ul></div>
      </div>
      <div class="footer-bottom"><span>© ${new Date().getFullYear()} Shoug Alomran · CYS403 Project Prep Hub</span><span>ID: CYS403_PROJECT</span></div>`;

    const layout = document.createElement("div");
    layout.className = "layout";
    content.parentNode.insertBefore(layout, content);
    main.appendChild(topbar);
    main.appendChild(content);
    main.appendChild(footer);
    layout.appendChild(sidebar);
    layout.appendChild(backdrop);
    layout.appendChild(main);
    body.insertBefore(header, layout);

    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#content";
    skip.textContent = "Skip to content";
    skip.dataset.arText = "انتقل إلى المحتوى";
    body.insertBefore(skip, header);

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.id = "hub-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    body.appendChild(toast);

    const dlg = document.createElement("dialog");
    dlg.id = "import-dialog";
    dlg.setAttribute("aria-labelledby", "import-title");
    dlg.innerHTML = `
      <div class="dialog-head"><h3 id="import-title" data-ar-text="استيراد التقدم">Import progress</h3></div>
      <div class="dialog-body">
        <p class="mono small import-meta"></p>
        <p><strong data-ar-text="دمج">Merge</strong>: <span data-ar-text="يضيف المخاطر والمراجع والمقترحات من الملف إلى ما لديك (العناصر ذات المعرف نفسه تُحدَّث).">adds risks, references and proposals from the file to yours (items with the same ID are updated) and fills in other answers.</span></p>
        <p><strong data-ar-text="استبدال">Replace</strong>: <span data-ar-text="يحذف ما في هذا المتصفح ويستخدم الملف فقط.">discards what is in this browser and uses the file only.</span></p>
      </div>
      <div class="dialog-foot">
        <button type="button" class="btn ghost" data-import="cancel" data-ar-text="إلغاء">Cancel</button>
        <button type="button" class="btn danger" data-import="replace" data-ar-text="استبدال">Replace</button>
        <button type="button" class="btn primary" data-import="merge" data-ar-text="دمج">Merge</button>
      </div>`;
    body.appendChild(dlg);
    dlg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-import]");
      if (!b) return;
      const mode = b.dataset.import;
      dlg.close();
      if (mode === "cancel") { pendingImport = null; return; }
      finishImport(mode);
    });

    if (page) document.title = `${page.en} | CYS403 Project | SHOUG.TECH`;
  }

  /* ------------------------------------------------------------ behaviour */
  function updateToolLabels() {
    const light = document.documentElement.dataset.theme === "light";
    const tl = document.getElementById("theme-label");
    if (tl) tl.textContent = light ? Hub.t("Dark", "داكن") : Hub.t("Light", "فاتح");
    const tt = document.getElementById("theme-toggle");
    if (tt) {
      tt.setAttribute("aria-pressed", String(light));
      tt.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    }
    const lg = document.getElementById("lang-toggle");
    if (lg) {
      const ar = Hub.lang() === "ar";
      lg.textContent = ar ? "EN" : "AR";
      lg.setAttribute("lang", ar ? "en" : "ar");
      lg.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية");
    }
    const pal = localStorage.getItem("shoug-palette") || "original";
    document.querySelectorAll("#palette-menu [data-palette]").forEach((b) =>
      b.setAttribute("aria-checked", String(b.dataset.palette === pal)));
  }

  function wire() {
    const html = document.documentElement;
    const isMobile = () => window.matchMedia("(max-width: 900px)").matches;

    // sidebar
    if (localStorage.getItem("cys403-sidebar") === "collapsed") body.classList.add("sidebar-collapsed");
    const dirBtn = document.getElementById("dir-toggle");
    const dirBtnM = document.getElementById("dir-toggle-m");
    const syncDir = () => {
      const open = isMobile() ? body.classList.contains("sidebar-open") : !body.classList.contains("sidebar-collapsed");
      dirBtn.setAttribute("aria-expanded", String(open));
      dirBtnM.setAttribute("aria-expanded", String(open));
    };
    const toggleDir = () => {
      if (isMobile()) body.classList.toggle("sidebar-open");
      else {
        body.classList.toggle("sidebar-collapsed");
        localStorage.setItem("cys403-sidebar", body.classList.contains("sidebar-collapsed") ? "collapsed" : "open");
      }
      syncDir();
    };
    dirBtn.addEventListener("click", toggleDir);
    dirBtnM.addEventListener("click", toggleDir);
    document.getElementById("dir-close").addEventListener("click", toggleDir);
    document.querySelector(".sidebar-backdrop").addEventListener("click", () => { body.classList.remove("sidebar-open"); syncDir(); });
    syncDir();

    document.querySelector(".tree").addEventListener("click", (e) => {
      const btn = e.target.closest(".tree-toggle");
      if (!btn) return;
      const li = btn.parentElement;
      li.classList.toggle("collapsed");
      const open = !li.classList.contains("collapsed");
      btn.setAttribute("aria-expanded", String(open));
      btn.querySelector(".br").textContent = open ? "[-]" : "[+]";
      const st = JSON.parse(localStorage.getItem("cys403-tree") || "{}");
      st[li.dataset.group] = !open;
      localStorage.setItem("cys403-tree", JSON.stringify(st));
    });

    // theme
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next = html.dataset.theme === "light" ? "dark" : "light";
      html.dataset.theme = next;
      html.style.backgroundColor = next === "light" ? "#f6f4fb" : "#05020a";
      localStorage.setItem("shoug-theme", next);
      updateToolLabels();
      document.dispatchEvent(new CustomEvent("hub:theme"));
    });

    // palette menu
    const palBtn = document.getElementById("palette-btn");
    const palMenu = document.getElementById("palette-menu");
    const closePal = (focus) => {
      palMenu.classList.remove("open");
      palBtn.setAttribute("aria-expanded", "false");
      if (focus) palBtn.focus();
    };
    palBtn.addEventListener("click", () => {
      const open = !palMenu.classList.contains("open");
      palMenu.classList.toggle("open", open);
      palBtn.setAttribute("aria-expanded", String(open));
      if (open) (palMenu.querySelector('[aria-checked="true"]') || palMenu.querySelector("button")).focus();
    });
    palMenu.addEventListener("click", (e) => {
      const b = e.target.closest("[data-palette]");
      if (!b) return;
      const id = b.dataset.palette;
      if (id === "original") html.removeAttribute("data-palette"); else html.dataset.palette = id;
      localStorage.setItem("shoug-palette", id);
      updateToolLabels();
      closePal(true);
      document.dispatchEvent(new CustomEvent("hub:theme"));
    });
    palMenu.addEventListener("keydown", (e) => {
      const items = Array.from(palMenu.querySelectorAll("button"));
      const i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === "Escape") closePal(true);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".header-tools")) closePal(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && body.classList.contains("sidebar-open")) { body.classList.remove("sidebar-open"); syncDir(); }
    });

    // language
    document.getElementById("lang-toggle").addEventListener("click", () => setLang(Hub.lang() === "ar" ? "en" : "ar"));

    // data actions (sidebar + any page button with data-action)
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-action]");
      if (!b) return;
      const a = b.dataset.action;
      if (a === "export") Hub.exportJSON();
      if (a === "import") Hub.importJSON();
      if (a === "reset") Hub.resetAll();
      if (a === "print") window.print();
    });

    // keep other open tabs in sync
    window.addEventListener("storage", (e) => {
      if (e.key === STORE_KEY) {
        // mutate in place so page modules holding a reference stay current
        const fresh = load();
        Object.keys(Hub.state).forEach((k) => { delete Hub.state[k]; });
        Object.assign(Hub.state, fresh);
        document.dispatchEvent(new CustomEvent("hub:external"));
      }
    });
  }

  /* --------------------------------------------------- clock & countdown */
  const pad = (n) => String(n).padStart(2, "0");
  Hub.countdownParts = function (iso) {
    if (!iso) return null;
    const t = new Date(iso).getTime();
    if (isNaN(t)) return null;
    const diff = t - Date.now();
    const abs = Math.abs(diff);
    return {
      past: diff < 0,
      d: Math.floor(abs / 864e5),
      h: Math.floor((abs % 864e5) / 36e5),
      m: Math.floor((abs % 36e5) / 6e4),
      s: Math.floor((abs % 6e4) / 1e3)
    };
  };

  function tick() {
    const now = new Date();
    const st = document.getElementById("sys-time");
    if (st) st.textContent = `[ ${pad(now.getHours())} ${pad(now.getMinutes())} ${pad(now.getSeconds())} ]`;
    const cd = document.getElementById("countdown");
    const chip = document.getElementById("countdown-chip");
    if (cd) {
      const p = Hub.countdownParts(Hub.state.meta.deadline);
      if (!p) { cd.textContent = Hub.t("SET DATE", "حدد التاريخ"); chip.classList.remove("alert"); }
      else if (p.past) { cd.textContent = Hub.t("PASSED", "انتهى"); chip.classList.add("alert"); }
      else {
        cd.textContent = `T-${p.d}D ${pad(p.h)}H ${pad(p.m)}M`;
        chip.classList.toggle("alert", p.d < 7);
      }
    }
    document.dispatchEvent(new CustomEvent("hub:tick"));
  }

  /* ---------------------------------------------------------------- init */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("reduce-motion");
  Hub.reducedMotion = () => document.documentElement.classList.contains("reduce-motion");

  buildShell();
  wire();
  updateToolLabels();
  Hub.applyLang(document);
  Hub.fillCompany(document);
  tick();
  setInterval(tick, 1000);
  document.addEventListener("hub:change", () => Hub.fillCompany(document));

  window.Hub = Hub;
})();
