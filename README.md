# CYS403 Project Prep Hub

A static study site for a four-person group preparing, writing and presenting the **CYS403 Security Risk Management, Governance and Control** semester project. It shares the visual language of the SHOUG.TECH CTF Lab (zinc surfaces, a red accent, Space Grotesk headings, rounded cards and full-width bands), restyled around risk management: the home page hero is a live 5×5 heat map of your top risks, and green-to-red risk-level colours run through the site. All text is bilingual EN/AR.

It is plain HTML, CSS and vanilla JavaScript. There is no framework, no build step and no backend. All progress is stored in the browser's `localStorage`.

> **Academic integrity:** the hub only helps you plan and track the work. The report text must be your own writing. Similarity above 5% scores zero.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

On Windows, use `python -m http.server 8000`. Any static file server works.

Opening `index.html` straight from disk (`file://`) mostly works. A local server is still recommended, because some browsers keep a separate `localStorage` for each `file://` page.

## Deploy

The site is plain files that use relative links, so it works at a domain root and in a subfolder.

- **Cloudflare Pages:** create a project from this repo. Set the framework preset to *None*, leave the build command empty and set the output directory to `/`.
- **GitHub Pages (live at <https://risk-managment.shoug-tech.com>):** deployed by the workflow in `.github/workflows/pages.yml` on every push to `main`. You can also run it by hand from the *Actions* tab with *Run workflow*.
  1. Go to *Settings › Pages › Build and deployment › Source* and choose **GitHub Actions**.
  2. In the same page, set *Custom domain* to `risk-managment.shoug-tech.com` and save. The `CNAME` file in the repo records the same domain.
  3. Add a DNS record for the subdomain: **CNAME** `risk-managment` → `shoug-alomran.github.io`. If the DNS is on Cloudflare, set it to *DNS only* (grey cloud) until GitHub has issued the certificate.
  4. Once the DNS check passes, tick **Enforce HTTPS**.

## Pages

| Path | Page |
| --- | --- |
| `/` | Overview: facts, alerts, deadline countdowns, overall progress, project log |
| `/company/` | Choose a Company: nine categories, a comparison helper and lock-in |
| `/rubric/` | Rubric Tracker: report /15 and presentation /10 with live totals |
| `/team/` | Team & Timeline: member names, assignment matrix, plan from Week 6 to Week 14 |
| `/report/` | Report Builder: required outline, page budget, formatting checklist, Word cheat sheet |
| `/risk-plan/` | Risk Plan Workbench: risk register, 5×5 heat map, methodology checklist |
| `/auth-evaluator/` | Authentication & Confidentiality worksheet |
| `/policy/` | Policy & Standards analysis (NCA ECC, SAMA CSF, PDPL, ISO 27001/27002, NIST CSF) |
| `/enhanced/` | Enhanced Approach & CIA board |
| `/references/` | References Manager (APA 7, 20-30 counter, cited-in-text tracking) |
| `/presentation/` | Slide plan, rehearsal timer, Q&A flashcards |
| `/concepts/` | Concept cards and a self-check quiz |

## Sharing progress (export / import)

Each browser keeps its own copy of the data, so the group shares a JSON file.

1. **Export:** open the **Sync** menu in the header and choose **Export JSON**, or use the button on the Overview page. This downloads `cys403-progress-YYYY-MM-DD.json`.
2. Send the file to the group chat.
3. **Import:** click **Import JSON** and choose the file. You then pick one of two options:
   - **Merge** adds the file's risks, references, proposals and rehearsals to yours (items with the same ID are updated) and fills in the other answers. For any answer that exists in both copies, the file's value wins.
   - **Replace** discards this browser's data and uses only the file.
4. Agree that one member keeps the master copy. That person merges everyone's exports before each meeting and sends the result back.

You can also export CSV files for Excel or Word:
- **Risk register:** use *Export to CSV* on the Risk Plan page. The file includes every field, inherent and residual scores, and levels.
- **References:** use *Export to CSV* on the References page. The file includes the formatted APA string and the in-text citation.

On the References page, *Copy formatted list* copies the references as rich text. When you paste them into Word, the italics and the Times New Roman 12 hanging indent are kept.

**Reset all** in the header's **Sync** menu erases this browser's data. Export a backup first.

## Printing

The checklists (Report Builder), risk register and heat map, rubric tables, policy matrix and team matrix all print cleanly on A4. The print stylesheet hides the navigation and switches to black on white. Use the **Print** buttons or your browser's print command.

## Preferences

These settings are stored separately from the project data:

- `shoug-theme`: `dark` (default) or `light`
- `shoug-lang`: `en` or `ar`. Arabic switches the page to `dir="rtl"`.

Translatable elements carry a `data-ar-text` attribute. Headings, navigation, buttons and labels are fully translated. The longer guidance text stays in English.

The site respects `prefers-reduced-motion`: the pulsing dots, the hero glow and the transitions are all disabled.

## Project structure

```
index.html              Overview
<page>/index.html       One folder per page (clean URLs)
styles/main.css         All styles, light/dark themes, RTL and print rules
javascripts/data.js     Shared content: sections, rubrics, checklists, standards, timeline
javascripts/core.js     Shell (header nav with dropdowns, mobile menu, footer, Contents
                        button, Sync menu, deadline pill), theme, AR/EN,
                        localStorage state, export/import, progress calculation
javascripts/pages/*.js  Page-specific logic
favicon.svg
```

All data lives under one `localStorage` key, `cys403-hub-v1`.

## Content notes

- The risk matrix uses score = likelihood × impact, with these levels: Low 1-4, Medium 5-9, High 10-16 and Critical 17-25. If your instructor gives a different matrix, use theirs and state it in the report.
- The risk register is seeded with seven rows labelled **EXAMPLE**. *Delete examples* removes them, and examples do not count toward the six-component coverage check.
- Check the current version of every standard on its official site before citing it. The summaries in the hub are only there to orient you.
- The concept cards link to the chapter breakdowns at <https://shoug-tech.com/academics/cybersecurity/cys403/slide-breakdowns/>.
