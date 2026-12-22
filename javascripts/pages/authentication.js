/* Authentication and data confidentiality evaluation */
(function () {
  "use strict";
  const S = window.Site,
    P = S.P,
    esc = S.esc,
    t = S.t;
  const A = P.authentication || {};
  const KEYS = ["technique", "finding"];
  const GROUPS = [
    {
      key: "login",
      hint: "e.g. password rules, one-time codes, authenticator app, biometrics, Nafath, device binding, lockout",
    },
    {
      key: "transactions",
      hint: "e.g. transaction OTP, 3-D Secure, transaction signing, limits, cooling-off for new payees, alerts",
    },
    {
      key: "confidentiality",
      hint: "e.g. TLS version and HSTS, encryption at rest, data masking, session timeout, privacy policy",
    },
  ];

  const all = () => GROUPS.flatMap((g) => S.filled(A[g.key], KEYS));

  function stats() {
    const list = all();
    const n = (r) =>
      list.filter((x) => String(x.rating).toLowerCase() === r).length;
    const dash = '<span class="muted">—</span>';
    const block = (k, kar, v) =>
      `<div class="data-block" role="listitem"><span class="k" data-ar-text="${kar}">${k}</span><span class="v">${v}</span></div>`;
    S.mount(
      "#stats",
      [
        block("Techniques reviewed", "التقنيات المُراجعة", list.length || dash),
        block("Strong", "قوي", list.length ? n("strong") : dash),
        block("Adequate", "مقبول", list.length ? n("adequate") : dash),
        block("Weak", "ضعيف", list.length ? n("weak") : dash),
        block("Not in place", "غير متوفر", list.length ? n("absent") : dash),
      ].join(""),
    );
  }

  function summary() {
    S.mount(
      "#auth-summary-text",
      S.prose(
        A.summary,
        "Overall evaluation: how strong authentication and data confidentiality are at the entity, and the most important gap.",
      ),
    );
    S.mount(
      "#rating-key",
      Object.keys(S.RATINGS)
        .map((k) => S.badge(S.RATINGS, k))
        .join(""),
    );
    S.section("auth-summary", S.has(A.summary) || S.showPlaceholders);
  }

  function group(g) {
    const list = S.visible(A[g.key], KEYS);
    S.mount(
      `#${g.key}-table`,
      `<div class="table-wrap"><table class="data">
      <thead><tr><th data-ar-text="التقنية">Technique</th><th data-ar-text="ما وجدناه">What we found</th><th data-ar-text="الدليل">Evidence</th><th data-ar-text="التقييم">Rating</th></tr></thead>
      <tbody>${list
        .map((r) => {
          const src = S.safeUrl(r.evidence);
          return `<tr>
          <td class="main">${S.text(r.technique, g.hint)}</td>
          <td>${S.text(r.finding, "How it works at the entity, and its strengths or limits")}</td>
          <td>${src ? `<a href="${esc(src)}" target="_blank" rel="noopener">${esc(src.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40))}</a>` : S.text(r.evidence, "Security page, FAQ, app screen…")}</td>
          <td class="nowrap">${S.badge(S.RATINGS, r.rating, "rating")}</td>
        </tr>`;
        })
        .join("")}</tbody></table></div>`,
    );
    S.section(g.key, list.length > 0);
  }

  function render() {
    stats();
    summary();
    GROUPS.forEach(group);
    const n = all().length;
    S.mount(
      "#hero-meta",
      n
        ? `<span class="status-tag">${n} ${esc(t("techniques", "تقنيات"))}</span>`
        : "",
    );
  }
  render();
  document.addEventListener("site:lang", render);
})();
