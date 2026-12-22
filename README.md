# CYS403 Security Risk Assessment

The public website for our **CYS403 Security Risk Management, Governance and Control** semester project: a security risk assessment of one digital service in Saudi Arabia, its risk management plan, and an enhanced security approach.

Live at <https://risk-managment.shoug-tech.com>.

It is plain HTML, CSS and vanilla JavaScript. There is no framework, no build step and no backend. It is bilingual EN/AR and has light and dark themes.

## Adding the content

**All of the site's text lives in one file: [`javascripts/content.js`](javascripts/content.js).** Every page reads from it.

- Anything left empty (`""`, `[]`, or `0` for scores) appears on the site as a dashed placeholder that says what goes there.
- Long text goes in backticks, with a blank line between paragraphs.
- Lists (issues, risks, measures, references…) start with blank entries: fill them in, copy an entry to add more, delete the ones you don't need.
- Any text can be `{ en: "...", ar: "..." }` instead of a plain string if you want an Arabic version.
- In a reference, wrap the title in `*asterisks*` to italicise it.
- Put the report PDF and slides in a `files/` folder and set `links.report` / `links.slides` (for example `"files/report.pdf"`). The "Read the Report" buttons appear once a link is set.

**Before sharing the site**, set `settings.showPlaceholders` to `false`. Placeholders, empty fields and empty sections are then hidden, so visitors only see finished content.

Where each part of `content.js` appears:

| Field                                                                             | Page                                              |
| --------------------------------------------------------------------------------- | ------------------------------------------------- |
| `entity`, `summary.executive`, `summary.takeaways`, `summary.conclusion`, `links` | Overview (home)                                   |
| `summary.introduction`, `entity.description`, `context`, `findings`               | Current Situation                                 |
| `risks`, `riskPlanNotes`                                                          | Risk Management Plan (and the home page heat map) |
| `authentication`                                                                  | Authentication & Confidentiality                  |
| `policy`                                                                          | Security Policies                                 |
| `approach`                                                                        | Enhanced Approach                                 |
| `references`                                                                      | References                                        |
| `team`, `course`                                                                  | About, footer                                     |

Risk scores are `likelihood × impact` (each 1-5). Levels: Low 1-4, Medium 5-9, High 10-16, Critical 17-25. The heat map, statistics, component counts and risk reduction are all worked out from the scores you enter.

## Pages

| Path               | Page                                                                                                                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `/`                | Overview: heat map, headline numbers, executive summary, top issues and risks, conclusion                            |
| `/findings/`       | Current Situation: introduction, company profile, operating context, major security issues, strengths and weaknesses |
| `/risk-plan/`      | Risk Management Plan: scoring method, control strategies, heat map, risks by IS component, risk register             |
| `/authentication/` | Authentication & Confidentiality: login, transaction and data-protection techniques with ratings                     |
| `/policy/`         | Security Policies: policies reviewed, standards used, guidance vs. standards                                         |
| `/approach/`       | Enhanced Approach: proposed measures, CIA triad, implementation and monitoring                                       |
| `/references/`     | References in APA 7                                                                                                  |
| `/about/`          | About: the brief, the two-phase methodology, scope, team, report and slides                                          |

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

On Windows, use `python -m http.server 8000`. Any static file server works.

## Deploy

The workflow in `.github/workflows/pages.yml` deploys to GitHub Pages on every push to `main` (or by hand from the _Actions_ tab). It leaves PDFs in the repository root (the course brief and rubric) and this README out of the published site; a report PDF in `files/` is published.

First-time setup:

1. _Settings › Pages › Build and deployment › Source_: choose **GitHub Actions**.
2. On the same page, set _Custom domain_ to `risk-managment.shoug-tech.com`. The `CNAME` file records the same domain.
3. DNS: add **CNAME** `risk-managment` → `shoug-alomran.github.io`. On Cloudflare, keep it _DNS only_ (grey cloud) until GitHub has issued the certificate.
4. Once the DNS check passes, tick **Enforce HTTPS**.

## Project structure

```
index.html                Overview
<page>/index.html         One folder per page
javascripts/content.js    ALL the project content (edit this)
javascripts/site.js       Header, footer, theme, AR/EN, placeholder helpers, heat map
javascripts/pages/*.js    Renders each page from content.js
styles/main.css           Styles, light/dark themes, RTL and print rules
favicon.svg
og-image.png              Link-preview banner (1200×630) for social media
```

## Notes

- The site states that the work is an academic exercise based on public information and passive observation, and that it is not affiliated with the entity assessed. Keep it that way: do not publish anything obtained by testing the entity's systems.
- The standards summaries on the Policy page are short orientations. Cite the current official version of each standard in the report.
