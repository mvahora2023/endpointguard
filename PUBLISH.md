# Publish and share safely

Publication-ready source has been reviewed; no repository has been created and no website has been published by this build. Public visibility, source upload, and Pages activation require explicit owner approval. No paid features may be enabled.

1. Review all source and fixture files; keep only the curated publication package. Do not include private files, screenshots, diagnostics, credentials, build/, or the ZIP itself. The Windows evidence is a sanitized owner-supplied transcript.
2. Sign into GitHub yourself and create a **public** repository named `endpointguard`. Do not enable paid products.
3. Extract the project and upload its contents to the repository root (README.md, fixtures/, scripts/, src/, tests/, docs/, etc.). Keep docs/index.html at that exact relative location. Commit to main. If using the GitHub website's Add file → Upload files, select the contents of the extracted project, not its enclosing folder.
4. Open the repository Settings → Pages. Under Build and deployment choose **Deploy from a branch**, then `main` and `/docs`, then Save. If GitHub's UI differs, locate branch-based Pages deployment in the Pages settings. Wait for GitHub to report successful deployment.
5. Open the URL GitHub actually displays, typically `https://YOUR-USERNAME.github.io/endpointguard/`. Do not claim a public link works until the following check succeeds.

## One-minute incognito acceptance checklist

- 0–15 sec: open a fresh private/incognito window and paste the actual Pages URL. Confirm no GitHub sign-in, permission prompt or download; dashboard appears with populated counts.
- 15–30 sec: choose a client and priority/severity filter, open one record and confirm details change.
- 30–45 sec: record a simulated review/escalation or offboarding audit; confirm timeline updates, then Reset restores the baseline.
- 45–60 sec: narrow the browser window; verify labels and controls are readable, tables scroll horizontally within their panels, no layout overlap, and no browser console errors (if time allows). Send the same verified URL, not the repository ZIP, to the recruiter.

If blank, confirm that docs/index.html, style.css, data.js and app.js are committed with exact lowercase names, and Pages is using /docs on main. For changes, rerun the author build, commit updated files and repeat the private-window check. No account changes or paid hosting are required for viewers.

Optional build verification on your Dell:
- Run scripts/Build.ps1 (PowerShell regeneration and Java tests).
- Open docs/index.html with network disabled; all assets are local.
- Review the case results in TEST-RESULTS.md. Browser automation is optional, not a runtime dependency.
