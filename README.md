# OIBSIP — Web Development & Designing

 fix/level1-final-verification
Three original Level 1 internship projects for **Oasis Infobyte**, by Varmitha Yogananthan.


Eight **Oasis Infobyte** internship projects by Varmitha Yogananthan. All three levels are available on `main`. The [showcase entry](index.html) groups the projects by level and distinguishes static demos from server-backed apps.

| Level | Projects | Start here |
| --- | --- | --- |
| 1 | EduSpark, Varmitha Portfolio, TempConvert | Static hub or the links below |
| 2 | Calculator, A. P. J. Abdul Kalam tribute, To-Do Planner, Login Authentication | [Level 2 setup notes](LEVEL2_README.md) |
| 3 | PizzaCraft pizza builder and admin dashboard | [PizzaCraft setup and verification](WebDev-L3-PizzaDelivery/README.md) |

## Level 1 project links

 main
| Task | Working entry | Technology | Documentation |
| --- | --- | --- | --- |
| 1 | [EduSpark landing page](WebDev-L1-LandingPage/index.html) | HTML5 + CSS3 | [README](WebDev-L1-LandingPage/README.md) |
| 2 | [Personal portfolio](WebDev-L1-Portfolio/index.html) | HTML5 + CSS3 | [README](WebDev-L1-Portfolio/README.md) |
| 3 | [TempConvert — Climate Glass](WebDev-L1-TemperatureConverter/index.html) | HTML5 + CSS3 + vanilla JavaScript | [README](WebDev-L1-TemperatureConverter/README.md) |

The root [`index.html`](index.html) is the project hub. GitHub's file viewer displays HTML source; serve the files locally or configure Pages to see the rendered sites.

## Official requirements and status

 fix/level1-final-verification
[LEVEL1_SUBMISSION_CHECKLIST.md](LEVEL1_SUBMISSION_CHECKLIST.md) maps the implementation to the [official SIP task list](https://docs.google.com/document/d/1p4uB1o7RU3YqfUDFXRbL-YSMS-x6vM90LMo_IV7jgq0/edit), reached from the 6 November 2026 Oasis Infobyte orientation email and rechecked on 12 November 2026. Level 1 requires **all three** core tasks. The extra dashboards and downloadable resume exceed the mandatory task-card scope.

The original [PR #1](https://github.com/VarmithaYogananthan/OIBSIP/pull/1) **was merged** into `main` on 12 November 2026. Final audit fixes are reviewed separately on `fix/level1-final-verification`; no PR is merged automatically. The verified base on `main` is `9a8f39a`.

[LEVEL1_SUBMISSION_CHECKLIST.md](LEVEL1_SUBMISSION_CHECKLIST.md) maps the implementation to the [official SIP task list](https://docs.google.com/document/d/1p4uB1o7RU3YqfUDFXRbL-YSMS-x6vM90LMo_IV7jgq0/edit), reached from the 6 November 2026 Oasis Infobyte orientation email and rechecked on 12 November 2026. Oasis requires all tasks in **one chosen level** (3 in Level 1, 4 in Level 2, or 1 in Level 3). This repository includes all eight projects. Tagged LinkedIn demos, peer comments, and the official submission form are separate from the code deliverables. The extra dashboards and downloadable resume exceed the mandatory task-card scope.

Both [PR #1](https://github.com/VarmithaYogananthan/OIBSIP/pull/1) and final verification [PR #2](https://github.com/VarmithaYogananthan/OIBSIP/pull/2) are **merged** into `main`. The PR #2 merge commit is [`1220fd1`](https://github.com/VarmithaYogananthan/OIBSIP/commit/1220fd1e71f91b663bd6336392ade106d6c0cb2c).
 main

## Run locally

```sh
git clone https://github.com/VarmithaYogananthan/OIBSIP.git
cd OIBSIP
 fix/level1-final-verification
git checkout main
python3 -m http.server 8000
```

Open `http://localhost:8000/` for the hub. The three task folders are direct entries beneath it. The static pages have no install step or build system. Use HTTP for the browser-local demos so they share a consistent origin.

python3 -m http.server 8000
```

Open `http://localhost:8000/` for the hub. The six static demos have no install step or build system. Use HTTP for browser-local storage on a consistent origin. The Flask login app and PizzaCraft need their own servers; the hub links to setup guides for those two projects.
 main

## Extra EduSpark experiences

The original Task 1 landing page remains **HTML/CSS-only**. Its course images, headings and Explore actions open separate static [Web Development](WebDev-L1-LandingPage/courses/web-development.html), [UI/UX](WebDev-L1-LandingPage/courses/ui-ux-design.html) and [Python](WebDev-L1-LandingPage/courses/python-programming.html) details pages.

- [Learner landing](WebDev-L1-LandingPage/apps/user/welcome.html) → [Learner dashboard](WebDev-L1-LandingPage/apps/user/index.html): catalog search/filter, course details, local demo profiles, enrollment, lesson checklists, progress and announcements.
- [Admin landing](WebDev-L1-LandingPage/apps/admin/welcome.html) → [Admin dashboard](WebDev-L1-LandingPage/apps/admin/index.html): course create/edit/hide/delete, learner management, announcements, reports and CSV export.

JavaScript is confined to these optional apps and Task 3. The dashboards are **public, browser-local prototypes** without secure authentication, backend services or cross-device synchronization. Their local data is shared only on the same origin/browser profile. See [app documentation](WebDev-L1-LandingPage/apps/README.md).

## Portfolio and public resume
 fix/level1-final-verification

The portfolio retains the original portrait, maroon/rose/gold identity, 11 project entries, education and training. Verified destinations are used where supplied; projects without public source/demo links remain informational.

The [one-page public resume](WebDev-L1-Portfolio/assets/Varmitha_Resume_Public.pdf) has working preview and download actions. It omits a residential street address and private personal CV fields. The final audit checked its HTTP/MIME response, download bytes and rendered page. Review personal details and current training statuses before submission.

## Verification and screenshots

[TESTING.md](TESTING.md) records actual results, limitations, commands and the audit against the `/OIBSIP/` hosting prefix. The task folders each contain real Chromium `screenshots/desktop.png` and `screenshots/mobile.png` captures. The optional browser suites require Python Playwright and Chromium as test tooling; the sites themselves have no runtime packages.



The portfolio retains the original portrait, maroon/rose/gold identity, 11 project entries, education and training. Verified destinations are used where supplied; projects without public source/demo links remain informational.

The [one-page public resume](WebDev-L1-Portfolio/assets/Varmitha_Resume_Public.pdf) has working preview and download actions. It omits a residential street address and private personal CV fields. The final audit checked its HTTP/MIME response, download bytes and rendered page. Review personal details and current training statuses before submission.

## Verification and screenshots

[TESTING.md](TESTING.md) records actual results, limitations, commands and the audit against the `/OIBSIP/` hosting prefix. The Level 1 folders contain captures from the earlier release. The GitHub Actions showcase runs generate updated Level 1 and Level 2 screenshots as artifacts. The optional browser suites require Python Playwright and Chromium as test tooling; the sites themselves have no runtime packages.

 main
```sh
node --test tests/converter.test.cjs
python3 tests/browser-check.py --base-url http://127.0.0.1:8000 --chromium /usr/bin/chromium
python3 tests/feature-check.py --base-url http://127.0.0.1:8000 --chromium /usr/bin/chromium
python3 tests/eduspark-apps.py --base-url http://127.0.0.1:8000 --chromium /usr/bin/chromium
```

 fix/level1-final-verification
The additional `tests/submission-audit.py` checks subpath assets, resume actions and extended cross-app workflows. The [GitHub Actions workflow](.github/workflows/verify-oibsip-level1.yml) serves the checkout under `/OIBSIP/` and runs all four browser suites plus the Node tests. Check the current PR's **Checks** tab before merging.

The additional `tests/submission-audit.py` checks subpath assets, resume actions and extended cross-app workflows. The [GitHub Actions workflow](.github/workflows/verify-oibsip-level1.yml) serves the checkout under `/OIBSIP/` and runs all four browser suites plus the Node tests. The final-verification PR #2 GitHub Actions run [43194354478](https://github.com/VarmithaYogananthan/OIBSIP/actions/runs/43194354478) passed before it was merged.
 main

## GitHub Pages — activation still required

On 12 November 2026, the Pages API and expected public URL both returned **404**. A published site was not verified, and this audit did not enable hosting.

 fix/level1-final-verification
To activate after reviewing the final verification PR:

1. Merge the reviewed fixes into `main` when satisfied.

To activate GitHub Pages after the final PR merge:

1. PR #2 has already been merged into `main`; no further PR merge is required.
 main
2. In this repository, open **Settings → Pages → Build and deployment**.
3. Set **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)**, then **Save**.
4. Wait for the Pages build/deployment to succeed in **Actions**.
5. Verify the expected address `https://varmithayogananthan.github.io/OIBSIP/` returns the project hub; follow all three task links, course pages, role pages and resume download. Treat this address as a proposed destination until deployment is confirmed.

The browser audit verified the repository subpath locally. It does not prove a public deployment is live. No custom domain or build system is needed.

## Personal submission steps

Review the final sites and resume, then follow the [submission checklist](LEVEL1_SUBMISSION_CHECKLIST.md). Record one live demo per task, beginning with a two-second title card containing full name, track and task title. Post the demos to LinkedIn, tag Oasis Infobyte and include `#oasisinfobyte`; leave substantive comments on at least two fellow interns' videos. Submit repository/documentation links and a live demo if applicable through the official form in the orientation email.

The orientation email states **15 December 2026** as the deadline; check official communications for changes. No videos, LinkedIn posts, peer comments or official form submission were made by this repository audit.
