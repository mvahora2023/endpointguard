# EndpointGuard — Identity & Endpoint Compliance Lab

An independent AI-assisted portfolio simulation of identity and endpoint administration for managed IT services. No employer affiliation, no actual tenant, no real account changes, and no CMMC compliance or certification claim. All organizations, seven identities and six endpoints are fictional.

## Project overview

| Component | Implementation |
| --- | --- |
| Automation | Windows PowerShell; deterministic synthetic records and dry-run workflows |
| Processing | Java 21 standard library; validation and rule-based classification |
| Dashboard | Static HTML, CSS and JavaScript; no backend, login or external dependencies |
| Verification | 23/23 counted automated checks passed in owner-provided Windows output (1 PowerShell + 10 Java + 12 Node.js) |
| Hosting | Static GitHub Pages |

**Reproducibility:** See [Windows evidence](tests/windows-evidence.txt), [initial local evidence](tests/evidence.txt), and [test scope and limitations](TEST-RESULTS.md). The reported Windows build used Java/javac 21.0.12 and Node.js 24.20.0; it completed with zero input warnings. Local rendering was confirmed by the owner. See the separate dashboard verification report for the latest scope and limitations.

## Try it (no tools required)
Download or clone the full repository (extract it first if using ZIP), then open `docs/index.html` in your browser. The page loads bundled Java results with no backend, fetch, login or external dependencies. [Open the public dashboard](https://mvahora2023.github.io/endpointguard/).

1. Select U-02's Excess privilege finding. Explain the allowed Staff permission and log a remediation proposal, then an escalation.
2. Filter High / Boreal Studio to review U-03's disabled MFA and EP-03's disabled encryption. Select Medium for the outdated device.
3. Review U-05 and EP-05: incomplete evidence stays Unknown, not Compliant.
4. In Dry-run account workflow choose U-07 and Offboarding. Preview the proposed Disabled / None state, record the dry run and verify the audit timeline; the inventory remains unchanged.
5. Try onboarding or permission review. Reset returns the audit to its original PowerShell fixture. All browser state is temporary.

## Dashboard features

- Compliance charts, severity filters and investigation cards or table view.
- Identity and device explorers, permission comparisons and dry-run lifecycle workflow.
- Searchable audit history, guided recruiter scenario and light/dark themes.

## Architecture
```text
scripts/Generate.ps1
        | deterministic TSV (users / endpoints / dry-run audit)
        v
fixtures/ -----> src/Lab.java (validation, policy checks, findings, metrics)
                         |
                         v
                   docs/data.js
                         |
                         v
        docs/index.html + style.css + app.js + workspace.js (browser-only audit proposals)
```

The PowerShell generator defines the synthetic inventory and computes dry-run access changes. Java 21 standard library reads UTF-8 TSV, checks file structure, IDs and duplicates, validates applicable policy evidence, links endpoints to users and evaluates findings. Unknown/malformed evidence is not compliant. Structural errors reject rows and report warnings; missing/invalid headers stop the build. Known policy failures take precedence over Unknown, with both findings retained where applicable. The bundled dashboard uses **actual Java output**; the bundled fixtures were subsequently reproduced byte-for-byte by the owner on Windows.

## Fictional policy EG-01
- Active Staff: Standard permission. Active Support: Support permission. Other permissions fail the role/least-privilege check. MFA must be Yes for active accounts.
- Disabled users must have None permission; MFA is not applicable to disabled accounts. Unknown/malformed required identity evidence prevents a compliant result.
- Devices: present evidence, encryption Yes, updates Current, and a known owner in the same client. The owner association checks inventory consistency, not authorization or device possession.
- High: excessive/mismatched access, disabled MFA, retained access after offboarding, or encryption disabled. Medium: outdated updates. Unknown: missing or malformed required evidence. High/Medium failures are not cured by incomplete evidence.
- No automatic remediation. Verify evidence, confirm authorization, document change proposal and hand off appropriately. Audit rows represent dry runs, not actual account transactions. Policy evaluation is not CMMC assessment.

## Reproduce on Windows
Author prerequisites: Windows PowerShell 5.1 or PowerShell 7, Java 21 (JDK recommended; java/javac on PATH), optional existing Node.js. No administrator access or additional packages. Inspect script before execution and follow local execution policy.

```powershell
.\scripts\Build.ps1
Start-Process .\docs\index.html
```

Build compares regenerated fixture hashes to the included baseline, compiles with javac when available (Java source-file mode otherwise), runs Java tests, writes data.js and runs Node tests if available. No account-management cmdlets, network connections, installations or credentials. For intentional fixture edits, update baseline and tests first.

## Data format
Exact headers in fixtures/*.tsv; UTF-8 with LF line terminators, tabs separate fields, one record per line; no embedded tabs/newlines. IDs are uppercase letters, hyphen and digits. Evidence enums and client/owner references are evaluated by Java. Findings store record references, issue, severity, action. The Java JS assignment escapes strings and sorts object keys for reproducibility.

## Optional Microsoft learning mapping (documentation only)
- Fictional active/disabled accounts → Entra ID account state; real onboarding/offboarding requires authorization, access review, license/session decisions, documentation and verification.
- Role/permission checks → Entra directory roles and group-based assignment, least privilege; cloud and local roles differ.
- MFA status → Entra authentication methods / Conditional Access evidence; enabled status alone does not prove enforcement.
- Encryption and update evidence → Intune device compliance / update reporting; a real compliance policy also needs platform configuration and reliable current signals.
- Dry-run audit → change tickets and audit logs; independent approval and retention would matter in a real environment.

No sandbox entitlement was checked and no Microsoft service was accessed. Only if you already have a free, isolated developer sandbox and explicitly authorize it could we plan a separate read-only learning exercise with fictional test identities. No subscriptions, real organization tenants or live account changes. The public lab never depends on that exercise.

## Interview walkthrough (90 seconds)
- "This is an AI-assisted fictional compliance lab. PowerShell creates the inventory and dry-run audit; Java checks the evidence against a written policy and generates the dashboard."
- "U-02 has Admin permission as Staff: I propose Standard, verify the request and escalate. U-03 has disabled MFA and EP-03 is outdated and unencrypted. Unknown evidence is never counted as compliant."
- "For U-07, I preview offboarding and record the proposed disabled/no-access state. That does not change the account; it leaves a separate audit proposal."
- "This applies principles of role-based access, least privilege and evidence-driven escalation. It isn't enterprise administration or a CMMC certification tool."

## Limits
Not real identity management, MFA enforcement, encryption, patching, tenant integration, permission provisioning, immutable audit system, compliance platform or regulatory attestation. No authentication or backend; browser actions reset automatically on reload. The policy is intentionally narrow. Read TEST-RESULTS.md and PUBLISH.md before sharing.

## Dashboard verification

See [dashboard verification](V2-REVIEW.md) and [test transcript](tests/v2-evidence.txt) for the current UI checks and prior Windows verification scope.
