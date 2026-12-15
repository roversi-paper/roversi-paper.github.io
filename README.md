# RoVeRSI Project Website

A self-contained, static research project page. No build step, framework, CDN,
analytics service, or runtime package installation is required.

## Local Preview

Open `index.html` directly in a browser. Images, figures, scripts, and styles
use relative paths, including when the site is hosted under a GitHub Pages
repository subpath.

## GitHub Pages

1. Create a GitHub repository for this website.
2. Push the **contents of this directory** to the repository root on `main`.
3. Open **Settings > Pages > Build and deployment** and choose **GitHub Actions**
   as the source.
4. In **Actions**, select **Deploy project website** and choose **Run workflow**.
   Later pushes to `main` deploy automatically.

The included `.github/workflows/pages.yml` publishes the static directory.
The deployment URL appears in the completed workflow's `github-pages` environment.
The `.nojekyll` file also makes the static files suitable for branch-based Pages
hosting if you later choose to remove the custom deployment workflow.

## Before Publishing

- No paper PDF is bundled. Leave `paperUrl` empty until the paper is available
  on arXiv; the paper links remain disabled until a URL is configured.
- Confirm author order, author notes, affiliation, contact email, and results.
- Set the public source-code URL in `site.config.js` when available. Until
  then, the Code link is explicitly marked as coming soon and is disabled.
- Set `arxivUrl` in `site.config.js` after an arXiv record exists. No arXiv
  identifier or publication venue is fabricated.
- After choosing the public site URL, consider making `og:image` an absolute
  URL for social crawlers that do not resolve relative image metadata.

## Editing

| File | Purpose |
| --- | --- |
| `index.html` | Title, authors, project narrative, full results table, citation |
| `styles.css` | Layout, typography, colors, dark theme, responsive rules |
| `app.js` | Dataset selection, bars, ablations, stage tabs, figure dialog, copy |
| `site.config.js` | Public paper, code, arXiv and contact links |
| `assets/` | Figures rendered from the manuscript and bundled icons |

Interactive main-result and ablation values are in `app.js`; the complete
main-results table is in `index.html`. Keep these aligned with the manuscript.
The retention percentages compare gains over the initial agent, not raw scores.
Banking results use the 178 window-specific test tasks. RCA test scores average
three inference runs per fixed agent; these are not independent evolution runs.

Figure images retain the manuscript's annotations and measurements. The website
does not imply statistical significance, a matched search budget, or robustness
to every possible feedback-error distribution.

## Assets and Dependencies

The paper and paper figures belong to their respective authors. No license to
the research artifacts is implied by this website scaffold. The author affiliation
uses the Microsoft symbol from Microsoft's
[website logo asset](https://uhf.microsoft.com/images/microsoft/RE1Mu3b.png).

Icons use a locally bundled copy of Lucide 0.468.0, licensed under ISC.
Its license is included in `assets/vendor/LUCIDE-LICENSE.txt`.
