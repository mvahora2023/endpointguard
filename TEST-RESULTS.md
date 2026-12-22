# Verification report — EndpointGuard

## Windows verification (2026-12-22)

| Check | Result | Evidence |
| --- | --- | --- |
| PowerShell fixture byte-for-byte reproduction | 1/1 PASS | [windows-evidence.txt](tests/windows-evidence.txt) |
| Java validation and rule tests | 10/10 PASS | Windows transcript; src/Lab.java |
| Node UI logic with stub DOM | 12/12 PASS | Windows transcript; tests/check-ui.cjs |
| **Counted automated checks** | **23/23 PASS** | One PASS line per counted check |
| javac compilation and Java execution | Successful | Reported build exit 0 |
| Java dashboard generation | Successful, 0 warnings | Windows transcript |
| JavaScript syntax | Successful | Build exit 0; the script fails on syntax error |
| Local browser rendering | Confirmed by owner screenshots | Screenshots not included for privacy |

The Windows transcript is owner-provided evidence, not a direct execution by the publication reviewer. The reported build used Java/javac 21.0.12 and Node.js 24.20.0. The Node harness executes delivered JS with a small simulated DOM. It verifies counts and event-handler logic, not real-browser visual layout or full accessibility.

## Earlier local environment verification

The included [initial transcript](tests/evidence.txt) preserves the original Java 21 source-file and Node execution, including 10 Java and 12 JavaScript checks, repeated byte-identical Java generation, syntax check and artifact SHA-256s. Its unavailable Windows and Chromium checks describe that earlier environment, not the later owner's Windows run.

## Scope and outstanding checks

- Manual browser interaction, mobile overflow, keyboard navigation, accessibility, console checks and real-browser offline behavior: not fully verified. Local rendering is confirmed.
- Public GitHub Pages deployment and logged-out access: not verified before publication.
- Real enterprise systems, identities, installations, and production security investigations: deliberately not performed. All public records and audit events are fictional.
- No certification, employer affiliation, or enterprise compliance claim.

## Re-run

From the extracted project root, with Java 21 and Windows PowerShell (Node optional for authors):

```powershell
.\scripts\Build.ps1
Start-Process .\docs\index.html
```

The optional Playwright test at tests/browser_checks.py can be run on a machine that already has Python Playwright and Chromium. It is not required for the static website. Run `python tests/browser_checks.py` and optionally set LAB_CHROMIUM to an existing Chromium executable. The earlier automated real-browser attempt was blocked by the missing local Chromium binary.

See [publishing and acceptance instructions](PUBLISH.md).
