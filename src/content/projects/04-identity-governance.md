---
title: "Identity governance & administration (IGA)"
order: 4
status: built
domain: "Governance · Banking workforce"
summary: "HR-driven joiner/mover/leaver, separation-of-duties checks before access is granted, access reviews that remove access the moment a reviewer says no, drift detection in applications, and signed evidence auditors can check offline."
# repo: 04-identity-governance  # TODO: uncomment once the GitHub repo is public
stack: [Python / FastAPI, Open Policy Agent (Rego), Keycloak 26, SCIM 2.0 connectors, Docker]
standards: ["SCIM 2.0 (RFC 7643 / 7644)", "OIDC + PKCE, private_key_jwt", "SOX ITGC", "DORA Art. 9", "ISO/IEC 27001:2022 A.5.3, A.5.18, A.8.15"]
highlights:
  - Joiner, mover and leaver driven by HR over SCIM
  - Toxic combinations blocked before anyone approves
  - Unreviewed high-risk access is revoked, not certified
  - Signed evidence packs with a hash-chained audit log
metrics:
  - { value: "56", label: "unit tests" }
  - { value: "14", label: "SoD policy tests" }
  - { value: "15", label: "end-to-end tests" }
---

## The problem

In most banks, access is granted quickly and removed slowly. A payments clerk moves to accounts payable and keeps the right to initiate payments. A leaver is disabled in the directory, but their account in the core banking system stays active for a week. Someone with admin rights in an application's own console grants access that no approval process ever saw. At audit time, a team spends days assembling spreadsheets that nobody can prove are complete.

The regulations (SOX, DORA, ISO 27001) do not ask for a product. They ask the bank to show that access follows the job, that toxic combinations never happen, that someone reviews access regularly, and that the record can be trusted.

## Approach

```mermaid
flowchart LR
    hr(["HR system"]) -- "SCIM: joiner / mover / leaver" --> iga["IGA service"]
    iga -- "allowed?" --> opa["OPA<br/>SoD policy"]
    iga -- "accounts + groups" --> kc["Keycloak<br/>workforce IdP"]
    iga -- "SCIM: users + groups" --> cb["Core banking"]
    console(["App admin console"]) -. "drift, found by reconciliation" .-> cb
```

- **HR is the source of truth.** Job code and department decide birthright access through business roles. A mover loses the old job's access and gets the new one's. Any access they requested earlier goes to their new manager for confirmation. A leaver is disabled everywhere, and their sessions end at once.
- **Separation of duties before approval.** Risk owns the rules as data (maker-checker, vendor fraud, admin vs. business user, govern vs. audit). OPA checks them when a request is submitted, again when it is fulfilled, and for every birthright grant. A business role that is toxic on its own stops the service from starting.
- **Four eyes everywhere.** The manager approves, then the owner of the access. Nobody approves or reviews their own access; that step moves up the management chain.
- **Reviews with consequences.** Saying "no" removes the access in the application immediately. Items nobody decided are escalated, and high-risk access is revoked at the due date instead of being quietly certified.
- **Reconciliation.** Every account in every application is compared with what was approved. Orphan accounts, access granted outside the process and failed provisioning become findings with one-click remediation.
- **Evidence you can check.** Auditors download a ZIP with one CSV per control and the full audit log. The audit log is hash-chained and the manifest is signed, so an auditor can verify it offline without access to the IGA.

## Key decisions

| Decision | Why |
|---|---|
| Buy or adopt the engine in production; keep the access model, SoD rules and acceptance tests as code | Connectors and review UX at bank scale are a product; the bank-specific rules should stay portable and reviewable |
| The IGA holds desired state; targets are reconciled to it | A failed provisioning call never undoes a decision, and drift is found instead of assumed away |
| Birthright wins on a move | Requested access that conflicts with the new job is revoked with the reason recorded; the rest is reviewed by the new manager |
| Unreviewed high-risk access is revoked at the due date | A campaign must not certify access just because nobody looked |
| Only auditors export evidence; admins cannot also be auditors | The team that administers access should not produce its own audit evidence |

## Results

- 15 end-to-end tests run against the full stack with real sign-ins: a joiner provisioned to Keycloak and core banking, a mover whose access changes in both, a leaver whose session ends on the next click, a maker blocked from checker rights, a request through manager and owner, a revoke that reaches core banking at once, a deadline drill, drift from the application's admin console found and fixed, and an evidence pack that verifies.
- 56 unit tests cover the engine, routing rules, review deadlines and evidence tampering (an edited CSV, a rewritten manifest, a broken audit chain). 14 OPA tests cover the SoD policy.
- A consulting asset for the architecture playbook: an IAM maturity assessment questionnaire with a sample report.
