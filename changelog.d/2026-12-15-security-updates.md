---
date: 2026-12-15
type: security
impact: high
title: Security updates for email alerts and data processing
area: Engine
pr: 26
---
The engine uses updated components to send email alerts, read JSON and connect to SFTP servers.
No configuration changes are needed.

## Technical notes

The lockfiles select `lettre` 0.11.26 (RUSTSEC-2026-0665 through RUSTSEC-2026-0669),
`serde_json` 1.0.157 (RUSTSEC-2026-0649, RUSTSEC-2026-0650 and RUSTSEC-2026-0659),
`p521` 0.14.1 and `ecdsa` 0.17.1 (RUSTSEC-2026-0662 and RUSTSEC-2026-0675).
