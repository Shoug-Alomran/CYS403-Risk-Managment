/* Choose a Company */
(function () {
  "use strict";
  const H = window.Hub, S = H.state;
  const esc = H.esc;

  const CATEGORIES = [
    { id: "ecommerce", en: "E-commerce company", ar: "شركة تجارة إلكترونية", ex: ["Noon", "Jarir Bookstore (online store)", "Nahdi (online pharmacy)"],
      look: "Checkout security, saved cards, account takeover, delivery fraud, return scams." },
    { id: "banking", en: "Online banking", ar: "الخدمات المصرفية الإلكترونية", ex: ["Al Rajhi Bank", "Saudi National Bank (SNB)", "STC Bank"],
      look: "Login and transaction authentication, beneficiary controls, fraud awareness pages. Benchmark with SAMA CSF." },
    { id: "payment", en: "Payment gateway", ar: "بوابة دفع", ex: ["HyperPay", "Moyasar", "PayTabs"],
      look: "PCI-related statements, 3-D Secure, merchant onboarding, tokenisation. Benchmark with SAMA CSF." },
    { id: "egov", en: "E-government", ar: "الحكومة الإلكترونية", ex: ["Absher", "Tawakkalna", "Najiz"],
      look: "Nafath / national SSO, OTP, impersonation scams, citizen data protection. Benchmark with NCA ECC and PDPL." },
    { id: "university", en: "University portal", ar: "بوابة جامعية", ex: ["Your own university's student portal", "KSU Edugate"],
      look: "Student credentials, SSO, grade integrity, phishing targeting students. Easy evidence: you are a user." },
    { id: "elearning", en: "E-learning", ar: "التعليم الإلكتروني", ex: ["Madrasati", "Rwaq", "Doroob"],
      look: "Minors' data (Madrasati), account sharing, exam integrity, availability during peak use." },
    { id: "mobile", en: "Mobile application", ar: "تطبيق جوال", ex: ["Jahez", "HungerStation", "Mrsool"],
      look: "App permissions, stored cards, location data, courier and customer fraud, app store privacy labels." },
    { id: "games", en: "Online games application", ar: "تطبيق ألعاب إلكترونية", ex: ["Jawaker", "A game published by a Saudi studio"],
      look: "Account theft, in-game purchases, minors, chat abuse. Verify the entity's KSA presence first." },
    { id: "social", en: "Social media application", ar: "تطبيق تواصل اجتماعي", ex: ["Haraj", "Jaco"],
      look: "Account takeover, scams between users, content moderation, personal data exposure. Verify KSA presence." }
  ];

  const CHECKS = [
    { id: "security", en: "Security page", ar: "صفحة الأمان" },
    { id: "faq", en: "FAQ", ar: "الأسئلة الشائعة" },
    { id: "privacy", en: "Privacy policy", ar: "سياسة الخصوصية" },
    { id: "appstore", en: "App store notes", ar: "ملاحظات المتجر" }
  ];

  const catName = (id) => { const c = CATEGORIES.find((x) => x.id === id); return c ? H.t(c.en, c.ar) : id; };

  function addCandidate(name, category, url) {
    name = (name || "").trim();
    if (!name) return;
    if (S.company.candidates.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      H.toast(H.t("Already on the shortlist", "موجود في القائمة"));
      return;
    }
    S.company.candidates.push({ id: H.uid("cand"), name, category, url: url || "", checks: {}, notes: "" });
    H.save();
    renderTable();
    H.toast(H.t("Added: ", "أُضيف: ") + name);
  }

  function renderCategories() {
    H.mount("#cat-grid", CATEGORIES.map((c, i) => `
      <div class="card hover">
        <div class="item-header">ITEM_0${i + 1} // CATEGORY</div>
        <h3 data-ar-text="${esc(c.ar)}">${esc(c.en)}</h3>
        <p class="small">${esc(c.look)}</p>
        <div class="mono small muted" style="margin-bottom:.4rem" data-ar-text="اقتراحات للبحث">SUGGESTIONS_TO_RESEARCH</div>
        <div class="btn-row">${c.ex.map((e) => `<button type="button" class="btn sm" data-add="${esc(e)}" data-cat="${c.id}" aria-label="Add ${esc(e)} to shortlist">+ ${esc(e)}</button>`).join("")}</div>
      </div>`).join(""));
    document.getElementById("cand-cat").innerHTML = CATEGORIES.map((c) => `<option value="${c.id}">${esc(H.t(c.en, c.ar))}</option>`).join("");
  }

  function renderTable() {
    const list = S.company.candidates;
    if (!list.length) {
      H.mount("#cand-table", `<div class="empty-state" data-ar-text="لا يوجد مرشحون بعد. أضيفوا جهة من الفئات أعلاه.">No candidates yet. Add one from the categories above or with the form.</div>`);
      renderLocked();
      return;
    }
    const rows = list.map((c, i) => {
      const score = CHECKS.filter((k) => c.checks[k.id]).length;
      const locked = S.company.locked === c.id;
      return `<tr data-id="${c.id}">
        <td class="mono muted">0x${String(i + 1).padStart(2, "0")}</td>
        <td class="main"><strong>${esc(c.name)}</strong><br><span class="small muted">${esc(catName(c.category))}</span>
          ${H.safeUrl(c.url) ? `<br><a class="small" href="${esc(H.safeUrl(c.url))}" target="_blank" rel="noopener noreferrer">${esc(c.url.replace(/^https?:\/\//, "").slice(0, 32))} ↗</a>` : ""}</td>
        ${CHECKS.map((k) => `<td style="text-align:center"><input type="checkbox" data-check="${k.id}" ${c.checks[k.id] ? "checked" : ""} aria-label="${esc(k.en)} found for ${esc(c.name)}"></td>`).join("")}
        <td><div class="meter" style="width:80px" role="img" aria-label="${score} of 4"><span style="width:${score * 25}%"></span></div><span class="mono small">${score}/4</span></td>
        <td style="min-width:180px"><input type="text" data-notes value="${esc(c.notes)}" placeholder="Notes" data-ar-placeholder="ملاحظات" aria-label="Notes for ${esc(c.name)}"></td>
        <td class="nowrap">
          ${locked ? `<span class="badge ok" data-ar-text="مُعتمد">LOCKED</span>` :
            `<button type="button" class="btn sm" data-lock ${S.company.locked ? "disabled" : ""} data-ar-text="اعتماد">Lock in</button>`}
          <button type="button" class="btn sm ghost danger" data-del aria-label="Remove ${esc(c.name)}">✕</button>
        </td></tr>`;
    }).join("");
    H.mount("#cand-table", `<div class="table-wrap"><table class="data">
      <caption class="sr-only">Candidate comparison</caption>
      <thead><tr><th>IDX</th><th data-ar-text="الجهة">Entity</th>${CHECKS.map((k) => `<th style="text-align:center" data-ar-text="${k.ar}">${k.en}</th>`).join("")}<th data-ar-text="الأدلة">Evidence</th><th data-ar-text="ملاحظات">Notes</th><th></th></tr></thead>
      <tbody>${rows}</tbody></table></div>`);
    renderLocked();
  }

  function renderLocked() {
    const name = H.companyName();
    const tag = document.getElementById("lock-tag");
    tag.textContent = name ? H.t("LOCKED", "مُعتمدة") : H.t("UNLOCKED", "غير محددة");
    if (!name) {
      H.mount("#locked-panel", `<div class="alert-banner warn"><span class="tag">PENDING</span><p data-ar-text="لم تُعتمد شركة بعد. أضيفوا مرشحين ثم اضغطوا اعتماد.">No company locked in yet. Shortlist candidates below, compare them, then press Lock in. The chosen name fills every [YOUR COMPANY] placeholder across the hub.</p></div>`);
      return;
    }
    const c = S.company.candidates.find((x) => x.id === S.company.locked);
    H.mount("#locked-panel", `<div class="card selected">
      <div class="item-header">TARGET_ENTITY // LOCKED</div>
      <h2 style="margin:.25rem 0">${esc(c.name)}</h2>
      <div class="meta-panel" style="margin:1rem 0">
        <div class="meta-row"><span class="k" data-ar-text="الفئة">Category</span><span class="v">${esc(catName(c.category))}</span></div>
        <div class="meta-row"><span class="k" data-ar-text="الأدلة">Evidence found</span><span class="v">${CHECKS.filter((k) => c.checks[k.id]).map((k) => H.t(k.en, k.ar)).join(", ") || "—"}</span></div>
      </div>
      <div class="btn-row"><a class="btn primary" href="../risk-plan/" data-ar-text="ابدأوا سجل المخاطر">Start the risk register</a>
      <button type="button" class="btn ghost danger" id="unlock" data-ar-text="إلغاء الاعتماد">Unlock</button></div>
    </div>`);
    document.getElementById("unlock").addEventListener("click", () => {
      if (!confirm(H.t("Unlock the chosen company?", "إلغاء اعتماد الشركة؟"))) return;
      S.company.locked = null; H.save(); renderTable();
    });
  }

  document.getElementById("cat-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (b) addCandidate(b.dataset.add, b.dataset.cat);
  });

  document.getElementById("add-cand").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    addCandidate(f.name.value, f.category.value, f.url.value);
    f.reset();
  });

  const tbl = document.getElementById("cand-table");
  tbl.addEventListener("change", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    const c = S.company.candidates.find((x) => x.id === tr.dataset.id);
    if (e.target.dataset.check) { c.checks[e.target.dataset.check] = e.target.checked; H.save(); renderTable(); }
    if ("notes" in e.target.dataset) { c.notes = e.target.value; H.save(); }
  });
  tbl.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    const id = tr.dataset.id;
    if (e.target.closest("[data-lock]")) {
      S.company.locked = id; H.save(); renderTable();
      H.toast(H.t("Company locked in", "تم اعتماد الشركة"));
      window.scrollTo({ top: 0, behavior: H.reducedMotion() ? "auto" : "smooth" });
    }
    if (e.target.closest("[data-del]")) {
      if (!confirm(H.t("Remove this candidate?", "حذف هذا المرشح؟"))) return;
      S.company.candidates = S.company.candidates.filter((x) => x.id !== id);
      if (S.company.locked === id) S.company.locked = null;
      H.save(); renderTable();
    }
  });

  function renderAll() { renderCategories(); renderTable(); }
  renderAll();
  document.addEventListener("hub:lang", renderAll);
  document.addEventListener("hub:external", renderAll);
})();
