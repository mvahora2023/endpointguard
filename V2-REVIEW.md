# Dashboard verification — EndpointGuard

The dashboard is a static portfolio lab with a verified, unchanged processing pipeline. No paid services, API calls, real customer information, account changes or endpoint changes.

## Features
- Security command center with fixture-derived compliance and severity visualizations, interactive severity filters, investigation cards and alternate table view.
- Searchable identity/device explorer, observed/expected permissions, before/after dry-run account workflow and searchable audit history.
- Guided excess-privilege scenario (approximately one minute), dark/light theme toggle, reset.

## Verification

- 10/10 original Java checks executed and passed via Java 21 source-file launcher.
- 12/12 original Node checks executed and passed against updated UI logic. The asset assertion allows the exact GitHub source hyperlink, which does not load remotely by default.
- 17/17 new workspace checks executed and passed in a Node simulated DOM harness.
- Java regenerated output exactly matched bundled docs/data.js; app.js and workspace.js syntax checks passed.
- The original PowerShell Windows fixture reproduction check is preserved; PowerShell executable is unavailable here, so it was not rerun for this candidate. Standalone javac is unavailable; Java source-file launcher executed the tests.
- Browser launch attempted for v2: Chromium wrapper reports missing binary (exit 127). Owner completed the eight manual preview acceptance checks across both projects. Independent visual, keyboard/accessibility and hosted acceptance checks are not covered by those results. Optional Playwright browser-v2.py is included.
- Previous Windows and browser acceptance evidence applies to v1 only; do not claim v2 has passed the old Windows or public browser acceptance checks.

Actual transcript: [tests/v2-evidence.txt](tests/v2-evidence.txt).

## Local preview and regression checks
Extract the complete folder first, then open docs/index.html. No installation or login required. Standalone preview HTML is a convenience copy that embeds CSS and JS.

From the project directory, using your existing Windows PowerShell, Java and Node:

```powershell
.\scripts\Build.ps1
node --check docs/workspace.js
node tests/check-workspace.cjs
Start-Process .\docs\index.html
```

If you already have Python and Playwright with Chromium installed: `python tests/browser-v2.py`. Do not install or pay for tools just to preview; manually test filters, guide actions, reset, themes, mobile width and keyboard navigation.

