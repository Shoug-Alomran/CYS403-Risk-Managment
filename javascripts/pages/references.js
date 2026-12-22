/* References in APA 7 style */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;

  /* Italicise *text* the way APA wants titles of standalone works; everything else is plain text. */
  const apa = (s) => esc(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");

  function render() {
    const list = S.visible(P.references, ["apa"]);
    S.mount(
      "#refs",
      list
        .map((r) => {
          const url = S.safeUrl(r.url);
          if (!S.has(r.apa))
            return `<li>${S.ph("Author, A. A. (Year). *Title of the work*. Publisher. https://…   (wrap titles in *asterisks* for italics)")}</li>`;
          return `<li><span>${apa(S.T(r.apa))}</span>${url ? ` <a class="ref-link" href="${esc(url)}" target="_blank" rel="noopener" aria-label="Open source">↗</a>` : ""}</li>`;
        })
        .join(""),
    );
    const n = S.filled(P.references, ["apa"]).length;
    S.mount(
      "#hero-meta",
      `<span class="status-tag">${n ? n : "0"} ${esc(t("sources", "مصادر"))}</span><span class="status-tag">APA 7</span>`,
    );
    S.section("ref-list", list.length > 0);
  }
  render();
  document.addEventListener("site:lang", render);
})();
