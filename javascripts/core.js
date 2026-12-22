/* ==========================================================================
   CYS403 Project Prep Hub — core
   Shell (header nav, mobile menu, footer, contents), theme, AR/EN,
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
      // Elements with child markup (e.g. a .js-company span) keep their English HTML.
      if (el.dataset.enText === undefined) {
        el.dataset.enText = el.textContent;
        if (el.children.length) el.dataset.enHtml = el.innerHTML;
      }
      if (ar) el.textContent = el.dataset.arText;
      else if (el.dataset.enHtml !== undefined) el.innerHTML = el.dataset.enHtml;
      else el.textContent = el.dataset.enText;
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
    { group: "plan", label: "PLAN/", en: "Plan", ar: "التخطيط", items: [
      { id: "company", path: "company/", idx: "01", file: "CHOOSE_COMPANY", en: "Choose a Company", ar: "اختيار الشركة", desc: "Pick and lock one KSA entity" },
      { id: "rubric", path: "rubric/", idx: "02", file: "RUBRIC_TRACKER", en: "Rubric Tracker", ar: "متتبع معايير التقييم", desc: "Self-score /15 and /10" },
      { id: "team", path: "team/", idx: "03", file: "TEAM_TIMELINE", en: "Team & Timeline", ar: "الفريق والجدول الزمني", desc: "Owners and the plan to Week 12" }
    ] },
    { group: "build", label: "BUILD/", en: "Build", ar: "البناء", items: [
      { id: "report", path: "report/", idx: "04", file: "REPORT_BUILDER", en: "Report Builder", ar: "بناء التقرير", desc: "Outline, page budget, formatting" },
      { id: "risk-plan", path: "risk-plan/", idx: "05", file: "RISK_PLAN", en: "Risk Plan Workbench", ar: "منصة خطة المخاطر", desc: "Register, scoring and heat map" },
      { id: "auth", path: "auth-evaluator/", idx: "06", file: "AUTH_EVALUATOR", en: "Auth & Confidentiality", ar: "المصادقة والسرية", desc: "Login, transaction, data protection" },
      { id: "policy", path: "policy/", idx: "07", file: "POLICY_STANDARDS", en: "Policy & Standards", ar: "السياسات والمعايير", desc: "Customer guidance vs. standards" },
      { id: "enhanced", path: "enhanced/", idx: "08", file: "ENHANCED_CIA", en: "Enhanced Approach & CIA", ar: "النهج المحسّن و CIA", desc: "Proposals mapped to C, I and A" },
      { id: "references", path: "references/", idx: "09", file: "REFERENCES", en: "References Manager", ar: "إدارة المراجع", desc: "APA 7, 20-30 sources" }
    ] },
    { group: "present", label: "PRESENT/", en: "Present", ar: "العرض", items: [
      { id: "presentation", path: "presentation/", idx: "10", file: "PRESENTATION", en: "Presentation Prep", ar: "التحضير للعرض", desc: "Slides, timer, Q&A deck" },
      { id: "concepts", path: "concepts/", idx: "11", file: "CONCEPT_REVIEW", en: "Concept Review", ar: "مراجعة المفاهيم", desc: "Reference cards and quiz" }
    ] }
  ];
  Hub.NAV = NAV;
  Hub.href = (p) => ROOT + p;
  const ALL_PAGES = NAV.flatMap((n) => n.items || [n]);

  const ICON = {
    mark: '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/><rect x="7.75" y="2" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".7"/><rect x="13.5" y="2" width="4.5" height="4.5" rx="1" fill="#fff"/><rect x="2" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".3"/><rect x="7.75" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/><rect x="13.5" y="7.75" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".7"/><rect x="2" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".2"/><rect x="7.75" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".3"/><rect x="13.5" y="13.5" width="4.5" height="4.5" rx="1" fill="#fff" opacity=".45"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/></svg>'
  };
  Hub.ICON = ICON;

  function navHTML() {
    const cur = (p) => (p.id === PAGE ? ' aria-current="page"' : "");
    return NAV.map((n) => {
      if (!n.group) {
        return `<div class="nav-item"><a class="nav-link${n.id === PAGE ? " active" : ""}" href="${Hub.href(n.path)}"${cur(n)} data-ar-text="${n.ar}">${n.en}</a></div>`;
      }
      const active = n.items.some((i) => i.id === PAGE);
      return `<div class="nav-item" data-dd>
        <button type="button" class="nav-link${active ? " active" : ""}" aria-expanded="false" aria-haspopup="true"><span data-ar-text="${n.ar}">${n.en}</span>${ICON.chev}</button>
        <div class="dropdown" role="menu">${n.items.map((i) => `<a role="menuitem" href="${Hub.href(i.path)}"${cur(i)}>
          <span class="dd-title"><span class="dd-idx">${i.idx}</span><span data-ar-text="${Hub.esc(i.ar)}">${Hub.esc(i.en)}</span></span>
          <span class="dd-desc">${Hub.esc(i.desc)}</span></a>`).join("")}</div></div>`;
    }).join("");
  }

  function mobileHTML() {
    return NAV.map((n) => {
      if (!n.group) return `<a href="${Hub.href(n.path)}"${n.id === PAGE ? ' aria-current="page"' : ""} data-ar-text="${n.ar}">${n.en}</a>`;
      return `<h4 data-ar-text="${n.ar}">${n.en}</h4>` + n.items.map((i) =>
        `<a href="${Hub.href(i.path)}"${i.id === PAGE ? ' aria-current="page"' : ""} data-ar-text="${Hub.esc(i.ar)}">${Hub.esc(i.en)}</a>`).join("");
    }).join("") + `<h4 data-ar-text="البيانات">Data</h4>
      <div class="btn-row" style="margin-top:.5rem"><button type="button" class="btn sm" data-action="export" data-ar-text="تصدير JSON">Export JSON</button>
      <button type="button" class="btn sm" data-action="import" data-ar-text="استيراد JSON">Import JSON</button></div>`;
  }

  function buildShell() {
    const content = document.getElementById("content");
    const page = ALL_PAGES.find((p) => p.id === PAGE);

    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `<div class="header-inner">
      <a class="logo" href="${Hub.href("")}" aria-label="CYS403 Risk Lab home"><span class="logo-mark">${ICON.mark}</span><span class="logo-text">CYS403</span></a>
      <nav class="main-nav" aria-label="Primary">${navHTML()}</nav>
      <div class="header-actions">
        <a class="deadline-pill" id="countdown-chip" href="${Hub.href("#deadlines")}" title="Submission deadline (Week 12)"><span class="dot"></span><span data-ar-text="التسليم">Submit</span> <b id="countdown">--</b></a>
        <button type="button" class="icon-btn" id="theme-toggle" aria-pressed="false"></button>
        <button type="button" class="icon-btn" id="lang-toggle" lang="ar">AR</button>
        <div class="nav-item hide-md" data-dd>
          <button type="button" class="icon-btn" aria-expanded="false" aria-haspopup="true" title="Share progress">${ICON.sync}<span data-ar-text="مزامنة">Sync</span></button>
          <div class="dropdown" role="menu">
            <button type="button" class="dd-btn" role="menuitem" data-action="export" data-ar-text="تصدير التقدم (JSON)">Export progress (JSON)</button>
            <button type="button" class="dd-btn" role="menuitem" data-action="import" data-ar-text="استيراد التقدم (JSON)">Import progress (JSON)</button>
            <div class="dd-sep"></div>
            <button type="button" class="dd-btn danger" role="menuitem" data-action="reset" data-ar-text="مسح كل شيء">Reset all data</button>
          </div>
        </div>
        <a class="btn primary sm hide-md" href="${Hub.href("risk-plan/")}" data-ar-text="منصة المخاطر">Risk Workbench</a>
        <button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="mobile-panel" aria-label="Menu">${ICON.menu}</button>
      </div></div>`;

    const mobile = document.createElement("div");
    mobile.className = "mobile-panel";
    mobile.id = "mobile-panel";
    mobile.innerHTML = mobileHTML();

    const footer = document.createElement("footer");
    footer.className = "site-footer";
    const col = (n) => `<div><h4 data-ar-text="${n.ar}">${n.en}</h4><ul>${n.items.map((i) =>
      `<li><a href="${Hub.href(i.path)}" data-ar-text="${Hub.esc(i.ar)}">${Hub.esc(i.en)}</a></li>`).join("")}</ul></div>`;
    footer.innerHTML = `<div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="logo" href="${Hub.href("")}"><span class="logo-mark">${ICON.mark}</span>CYS403</a>
          <p class="footer-blurb" data-ar-text="مختبر مشروع إدارة المخاطر الأمنية لمقرر CYS403: خطّطوا، قيّموا المخاطر، اكتبوا التقرير وتدربوا على العرض. نص التقرير يجب أن يكون من عملكم.">The CYS403 Security Risk Management project lab: plan the work, assess and treat the risks, build the report and rehearse the presentation. The report text itself must be your own work.</p>
          <p class="status-ok"><span class="pulse"></span><span data-ar-text="الحالة: يعمل · التخزين محلي">Status: operational · data stays in this browser</span></p>
        </div>
        ${NAV.filter((n) => n.group).map(col).join("")}
        <div><h4 data-ar-text="المقرر">The Course</h4><ul>
          <li><a href="https://shoug-tech.com/academics/cybersecurity/cys403/" data-ar-text="صفحة المقرر">CYS403 course page</a></li>
          <li><a href="${D.CHAPTERS.base}" data-ar-text="شرح الشرائح">Slide breakdowns</a></li>
          <li><a href="https://ctf-lab.shoug-tech.com/" data-ar-text="مختبر CTF (CYS401)">CTF Lab (CYS401)</a></li>
          <li><a href="https://shoug-tech.com/">SHOUG.TECH</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <label><span data-ar-text="اللغة">Language</span>
          <select id="lang-select" aria-label="Language"><option value="en">English</option><option value="ar">العربية</option></select></label>
        <span data-ar-text="© مجموعة مشروع CYS403. لأغراض الدراسة والتخطيط فقط.">© ${new Date().getFullYear()} CYS403 Semester Project Group. For study and planning purposes only.</span>
        <span>Security Risk Management, Governance and Control</span>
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

    if (page) document.title = PAGE === "home" ? "CYS403 Risk Lab | Security Risk Management Project" : `${page.en} | CYS403 Risk Lab`;
  }

  /* "03_RISK_REGISTER" -> "03 · Risk register" style eyebrows */
  Hub.prettyLabels = function (root) {
    (root || document).querySelectorAll(".section-label").forEach((el) => {
      if (el.dataset.pretty || el.dataset.arText) return;
      const m = /^(\d+)_(.+)$/.exec(el.textContent.trim());
      if (m) el.textContent = m[2].replace(/_/g, " ");
      el.dataset.pretty = "1";
    });
  };

  function buildTOC() {
    const panel = document.getElementById("toc-panel");
    const heads = Array.from(document.querySelectorAll("#content .section > h2, #content .section-head h2"));
    if (!heads.length) { document.querySelector(".floating").classList.add("hidden"); return; }
    panel.innerHTML = `<div class="toc-head" data-ar-text="في هذه الصفحة">On this page</div>` + heads.map((h, i) => {
      const sec = h.closest(".section");
      if (!sec.id) sec.id = "sec-" + (i + 1);
      return `<a href="#${sec.id}"><span>${String(i + 1).padStart(2, "0")}</span>${Hub.esc(h.textContent)}</a>`;
    }).join("");
    Hub.applyLang(panel);
  }
  Hub.buildTOC = buildTOC;

  /* ------------------------------------------------------------ behaviour */
  function updateToolLabels() {
    const light = document.documentElement.dataset.theme === "light";
    const tt = document.getElementById("theme-toggle");
    if (tt) {
      tt.innerHTML = light ? ICON.moon : ICON.sun;
      tt.setAttribute("aria-pressed", String(light));
      tt.setAttribute("aria-label", light ? Hub.t("Switch to dark mode", "الوضع الداكن") : Hub.t("Switch to light mode", "الوضع الفاتح"));
      tt.title = tt.getAttribute("aria-label");
    }
    const ar = Hub.lang() === "ar";
    const lg = document.getElementById("lang-toggle");
    if (lg) {
      lg.textContent = ar ? "EN" : "AR";
      lg.setAttribute("lang", ar ? "en" : "ar");
      lg.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية");
    }
    const ls = document.getElementById("lang-select");
    if (ls) ls.value = ar ? "ar" : "en";
  }

  function wire() {
    const html = document.documentElement;

    // dropdowns (header nav + sync menu)
    const items = Array.from(document.querySelectorAll("[data-dd]"));
    const closeAll = (except) => items.forEach((it) => {
      if (it === except) return;
      it.classList.remove("open");
      it.querySelector("[aria-expanded]").setAttribute("aria-expanded", "false");
    });
    items.forEach((it) => {
      const btn = it.querySelector("[aria-expanded]");
      const links = () => Array.from(it.querySelectorAll(".dropdown a, .dropdown button"));
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !it.classList.contains("open");
        closeAll(it);
        it.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown") { e.preventDefault(); closeAll(it); it.classList.add("open"); btn.setAttribute("aria-expanded", "true"); links()[0].focus(); }
      });
      it.querySelector(".dropdown").addEventListener("keydown", (e) => {
        const l = links(), i = l.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); l[(i + 1) % l.length].focus(); }
        if (e.key === "ArrowUp") { e.preventDefault(); l[(i - 1 + l.length) % l.length].focus(); }
        if (e.key === "Escape") { closeAll(); btn.focus(); }
      });
      it.addEventListener("focusout", (e) => { if (!it.contains(e.relatedTarget)) { it.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });
    });
    document.addEventListener("click", (e) => { if (!e.target.closest("[data-dd]")) closeAll(); });

    // mobile menu
    const mt = document.getElementById("menu-toggle");
    const mp = document.getElementById("mobile-panel");
    mt.addEventListener("click", () => {
      const open = !mp.classList.contains("open");
      mp.classList.toggle("open", open);
      mt.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    });

    // contents panel
    const tb = document.getElementById("toc-btn"), tp = document.getElementById("toc-panel");
    tb.addEventListener("click", () => {
      const open = !tp.classList.contains("open");
      tp.classList.toggle("open", open);
      tb.setAttribute("aria-expanded", String(open));
      if (open) { const a = tp.querySelector("a"); if (a) a.focus(); }
    });
    tp.addEventListener("click", (e) => { if (e.target.closest("a")) { tp.classList.remove("open"); tb.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (tp.classList.contains("open")) { tp.classList.remove("open"); tb.setAttribute("aria-expanded", "false"); tb.focus(); }
      if (mp.classList.contains("open")) { mt.click(); mt.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (tp.classList.contains("open") && !e.target.closest("#toc-panel, #toc-btn")) { tp.classList.remove("open"); tb.setAttribute("aria-expanded", "false"); }
    });

    // theme
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const next = html.dataset.theme === "light" ? "dark" : "light";
      html.dataset.theme = next;
      html.style.backgroundColor = next === "light" ? "#fafafa" : "#09090b";
      localStorage.setItem("shoug-theme", next);
      updateToolLabels();
      document.dispatchEvent(new CustomEvent("hub:theme"));
    });

    // language
    document.getElementById("lang-toggle").addEventListener("click", () => setLang(Hub.lang() === "ar" ? "en" : "ar"));
    document.getElementById("lang-select").addEventListener("change", (e) => setLang(e.target.value));

    // data actions (header, mobile panel, any page button with data-action)
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-action]");
      if (!b) return;
      const a = b.dataset.action;
      closeAll();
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
    const cd = document.getElementById("countdown");
    const chip = document.getElementById("countdown-chip");
    if (cd) {
      const p = Hub.countdownParts(Hub.state.meta.deadline);
      if (!p) { cd.textContent = Hub.t("set date", "حدد التاريخ"); chip.classList.remove("alert"); }
      else if (p.past) { cd.textContent = Hub.t("passed", "انتهى"); chip.classList.add("alert"); }
      else {
        cd.textContent = `T-${p.d}d ${pad(p.h)}h`;
        chip.classList.toggle("alert", p.d < 7);
      }
    }
    document.dispatchEvent(new CustomEvent("hub:tick"));
  }

  /* ---------------------------------------------------------------- init */
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("reduce-motion");
  Hub.reducedMotion = () => document.documentElement.classList.contains("reduce-motion");

  const _mount = Hub.mount;
  Hub.mount = function (el, html) { const r = _mount(el, html); if (r) Hub.prettyLabels(r); return r; };

  buildShell();
  wire();
  updateToolLabels();
  Hub.prettyLabels(document);
  Hub.applyLang(document);
  Hub.fillCompany(document);
  tick();
  setInterval(tick, 1000);
  document.addEventListener("hub:change", () => Hub.fillCompany(document));
  // page scripts render after this file; build the contents list once they are done
  window.addEventListener("load", buildTOC);
  document.addEventListener("hub:lang", () => setTimeout(buildTOC, 0));

  window.Hub = Hub;
})();
