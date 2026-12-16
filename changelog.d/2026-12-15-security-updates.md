---
date: 2026-12-15
type: security
impact: high
title: Security updates for email alerts and data processing
area: Engine
pr: 26
---
The engine uses updated components to send email alerts, read JSON and connect to SFTP servers.
The way the engine uses them did not reach the affected code, so SFTP keys do not need to be
replaced. No configuration changes are needed.

## Technical notes

The lockfiles select `lettre` 0.11.26 (RUSTSEC-2026-0665 through RUSTSEC-2026-0669),
`serde_json` 1.0.157 (RUSTSEC-2026-0649, RUSTSEC-2026-0650 and RUSTSEC-2026-0659),
`p521` 0.14.1 and `ecdsa` 0.17.1 (RUSTSEC-2026-0662 and RUSTSEC-2026-0675), and
`serde` 1.0.230 and `pin-project-lite` 0.2.19 in place of yanked releases. The workspace
requires `lettre` 0.11.26 and `serde_json` 1.0.157 or later. The engine sends email over SMTP
only and sets no custom header names or SMTP command arguments; SSH signs P-521 keys with
SHA-512 digests, which the `p521` advisories leave unaffected.
