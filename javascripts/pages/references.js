/* References Manager (APA 7) */
(function () {
  "use strict";
  const H = window.Hub, S = H.state, esc = H.esc;

  const TYPES = { web: "Web page", journal: "Journal article", book: "Book", report: "Report / standard", news: "News article" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const endDot = (s) => (s = String(s || "").trim()) && (/[.?!]$/.test(s) ? s : s + ".");
  function fmtDate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : "";
  }

  /* Returns [{t:text, i:italic}] segments so we can output HTML or plain text. */
  function apaSegments(r) {
    const seg = [];
    const push = (t, i) => { if (t) seg.push({ t, i: !!i }); };
    const year = String(r.year || "").trim() || "n.d.";
    const author = String(r.author || "").trim();
    const title = String(r.title || "").trim();
    let source = String(r.source || "").trim();
    const url = String(r.url || "").trim();
    const italicTitle = r.type === "web" || r.type === "book" || r.type === "report";
    if (source && author && source.toLowerCase() === author.replace(/\.$/, "").toLowerCase()) source = "";

    if (author) {
      push(endDot(author) + " ");
      push(`(${year}). `);
      if (italicTitle) { push(endDot(title), true); push(" "); } else push(endDot(title) + " ");
    } else {
      // APA: no author -> title moves to the author position
      if (italicTitle) { push(endDot(title), true); push(" "); } else push(endDot(title) + " ");
      push(`(${year}). `);
    }
    if (source) {
      if (r.type === "journal" || r.type === "news") { push(source.replace(/\.$/, ""), true); push(". "); }
      else push(endDot(source) + " ");
    }
    if (url) {
      if (r.accessed && r.type === "web") push(`Retrieved ${fmtDate(r.accessed)}, from ${url}`);
      else push(url);
    }
    return seg;
  }
  const apaHTML = (r) => apaSegments(r).map((s) => (s.i ? `<i>${esc(s.t)}</i>` : esc(s.t))).join("").trim();
  const apaText = (r) => apaSegments(r).map((s) => s.t).join("").trim();

  function inText(r) {
    const a = String(r.author || "").trim();
    const y = String(r.year || "").trim() || "n.d.";
    if (!a) return `("${String(r.title || "").split(" ").slice(0, 4).join(" ")}…", ${y})`;
    const people = /,\s*[A-Z]\./.test(a);
    if (!people) return `(${a.replace(/\.$/, "")}, ${y})`;
    const surnames = a.split(/,\s*(?:[A-Z]\.\s*)+,?\s*&?\s*|&\s*/).map((s) => s.replace(/[,&]/g, "").trim()).filter((s) => s && !/^[A-Z]\.$/.test(s));
    if (surnames.length >= 3) return `(${surnames[0]} et al., ${y})`;
    if (surnames.length === 2) return `(${surnames[0]} & ${surnames[1]}, ${y})`;
    return `(${surnames[0] || a}, ${y})`;
  }

  const sortKey = (r) => (String(r.author || r.title || "")).toLowerCase().replace(/^(the|a|an)\s+/, "");
  const sorted = () => S.refs.slice().sort((a, b) => sortKey(a).localeCompare(sortKey(b)) || String(a.year).localeCompare(String(b.year)));

  function renderStats() {
    const total = S.refs.length, cited = S.refs.filter((r) => r.cited).length;
    const inRange = total >= 20 && total <= 30;
    document.getElementById("ref-tag").textContent = `${total} / 20-30`;
    H.mount("#ref-stats", `
      <div class="data-block"><span class="k" data-ar-text="المجموع">Total</span><span class="v">${total}<small> / 20-30</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="مستشهد به">Cited in text</span><span class="v">${cited}<small>/${total}</small></span></div>
      <div class="data-block"><span class="k" data-ar-text="المتبقي للحد الأدنى">To minimum</span><span class="v">${Math.max(0, 20 - total)}</span></div>
      <div class="data-block"><span class="k" data-ar-text="التقدم">Progress</span><span class="v" style="font-size:1rem;padding-top:.5rem"><span class="meter" style="display:block"><span style="width:${Math.min(100, total / 20 * 100)}%"></span></span></span></div>`);
    let alert = "";
    if (total > 30) alert = `<div class="alert-banner" role="status"><span class="tag">OVER_LIMIT</span><p data-ar-text="أكثر من 30 مرجعًا. احذفوا الأضعف.">More than 30 references. Remove the weakest ones.</p></div>`;
    else if (total && !inRange) alert = `<div class="alert-banner warn" role="status"><span class="tag">BELOW_TARGET</span><p data-ar-text="أقل من 20 مرجعًا.">Fewer than 20 references. Keep collecting.</p></div>`;
    if (total && cited < total) alert += `<div class="alert-banner warn" role="status"><span class="tag">NOT_CITED</span><p><span data-ar-text="مراجع غير مستشهد بها في النص:">References not yet cited in the text:</span> ${total - cited}.</p></div>`;
    H.mount("#ref-alert", alert);
  }

  function renderList() {
    if (!S.refs.length) {
      H.mount("#ref-list", `<div class="empty-state" data-ar-text="لا توجد مراجع بعد. ابدأوا بصفحة الأمان وسياسة الخصوصية للشركة.">No references yet. Start with the company's security page and privacy policy.</div>`);
      return;
    }
    H.mount("#ref-list", `<div class="table-wrap"><table class="data">
      <caption class="sr-only">References in APA 7, alphabetical</caption>
      <thead><tr><th>#</th><th data-ar-text="المرجع (APA 7)">Reference (APA 7)</th><th data-ar-text="داخل النص">In-text</th><th data-ar-text="النوع">Type</th><th data-ar-text="مستشهد؟">Cited?</th><th class="no-print"></th></tr></thead>
      <tbody>${sorted().map((r, i) => `<tr data-id="${r.id}">
        <td class="mono muted">${String(i + 1).padStart(2, "0")}</td>
        <td class="main" style="min-width:320px;padding-inline-start:2.2em;text-indent:-1.4em">${apaHTML(r)}</td>
        <td class="mono small nowrap">${esc(inText(r))}</td>
        <td class="small nowrap">${esc(TYPES[r.type] || r.type)}</td>
        <td style="text-align:center"><input type="checkbox" data-cited ${r.cited ? "checked" : ""} aria-label="Cited in text"></td>
        <td class="nowrap no-print"><button type="button" class="btn sm" data-edit data-ar-text="تعديل">Edit</button>
          <button type="button" class="btn sm ghost danger" data-del aria-label="Delete reference">✕</button></td></tr>`).join("")}
      </tbody></table></div>`);
  }

  function render() { renderStats(); renderList(); }

  /* ---------- form ---------- */
  const form = document.getElementById("ref-form");
  let editing = null;
  const fields = ["type", "author", "year", "title", "source", "url", "accessed"];
  const readForm = () => { const o = {}; fields.forEach((k) => { o[k] = form.elements[k].value.trim(); }); return o; };
  form.addEventListener("input", () => { document.getElementById("preview").innerHTML = readForm().title ? apaHTML(readForm()) : "—"; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = readForm();
    if (!data.title) return;
    if (editing) Object.assign(S.refs.find((r) => r.id === editing), data);
    else S.refs.push(Object.assign({ id: H.uid("ref"), cited: false }, data));
    H.save();
    H.toast(editing ? H.t("Reference updated", "تم التحديث") : H.t("Reference added", "تمت الإضافة"));
    resetForm();
    render();
  });
  function resetForm() {
    editing = null;
    form.reset();
    form.elements.type.value = "web";
    document.getElementById("preview").textContent = "—";
    document.getElementById("ref-cancel").classList.add("hidden");
    const b = document.getElementById("ref-submit");
    b.dataset.enText = "Add reference"; b.dataset.arText = "إضافة";
    H.applyLang(form);
  }
  document.getElementById("ref-cancel").addEventListener("click", resetForm);

  document.getElementById("ref-list").addEventListener("change", (e) => {
    if (!("cited" in e.target.dataset)) return;
    S.refs.find((r) => r.id === e.target.closest("tr").dataset.id).cited = e.target.checked;
    H.save();
    renderStats();
  });
  document.getElementById("ref-list").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-id]");
    if (!tr) return;
    const r = S.refs.find((x) => x.id === tr.dataset.id);
    if (e.target.closest("[data-del]")) {
      if (!confirm(H.t("Delete this reference?", "حذف هذا المرجع؟"))) return;
      S.refs = S.refs.filter((x) => x.id !== r.id);
      H.save(); render();
    }
    if (e.target.closest("[data-edit]")) {
      editing = r.id;
      fields.forEach((k) => { form.elements[k].value = r[k] || ""; });
      document.getElementById("preview").innerHTML = apaHTML(r);
      document.getElementById("ref-cancel").classList.remove("hidden");
      const b = document.getElementById("ref-submit");
      b.dataset.enText = "Save changes"; b.dataset.arText = "حفظ التعديلات";
      H.applyLang(form);
      form.scrollIntoView({ behavior: H.reducedMotion() ? "auto" : "smooth" });
      form.elements.author.focus();
    }
  });

  /* ---------- copy / export ---------- */
  async function copyAll() {
    if (!S.refs.length) { H.toast(H.t("Nothing to copy", "لا شيء للنسخ")); return; }
    const list = sorted();
    const text = list.map(apaText).join("\n\n");
    const html = `<div style="font-family:'Times New Roman';font-size:12pt">${list.map((r) => `<p style="margin-left:0.5in;text-indent:-0.5in;line-height:1.5">${apaHTML(r)}</p>`).join("")}</div>`;
    try {
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([text], { type: "text/plain" })
        })]);
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else throw new Error("no clipboard");
      H.toast(H.t(`Copied ${list.length} references (italics kept when pasted into Word)`, `تم نسخ ${list.length} مرجعًا`));
    } catch (err) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); H.toast(H.t("Copied as plain text", "تم النسخ كنص")); }
      catch (e2) { H.toast(H.t("Copy failed: select the list manually", "فشل النسخ")); }
      ta.remove();
    }
  }
  document.getElementById("copy-all").addEventListener("click", copyAll);
  document.getElementById("copy-all-top").addEventListener("click", copyAll);

  document.getElementById("export-csv").addEventListener("click", () => {
    const head = ["#", "APA 7 reference", "In-text citation", "Type", "Author", "Year", "Title", "Source", "URL", "Accessed", "Cited in text"];
    const rows = sorted().map((r, i) => [i + 1, apaText(r), inText(r), TYPES[r.type] || r.type, r.author, r.year, r.title, r.source, r.url, r.accessed, r.cited ? "yes" : "no"]);
    H.download(`cys403-references-${H.stamp()}.csv`, H.csv([head].concat(rows)), "text/csv;charset=utf-8");
  });

  render();
  document.addEventListener("hub:lang", render);
  document.addEventListener("hub:external", render);
})();
