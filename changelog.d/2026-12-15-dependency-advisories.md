---
date: 2026-12-15
type: security
impact: low
title: Updated components for e-mail, SFTP and JSON
area: Engine
---
Components that send alert e-mails, sign in to SFTP servers and read JSON were updated for
reported security problems. The way the engine uses them did not reach the affected code, so
SFTP keys do not need to be replaced. No setting changes; everything works as before.

## Technical notes

In the engine's lock file: `lettre` 0.11.24 → 0.11.26 (RUSTSEC-2026-0665 to RUSTSEC-2026-0669),
`ecdsa` 0.17.0 → 0.17.1 and `p521` 0.14.0 → 0.14.1 (RUSTSEC-2026-0662, RUSTSEC-2026-0675,
through `russh`). In both lock files: `serde_json` 1.0.154 → 1.0.157 (RUSTSEC-2026-0649,
RUSTSEC-2026-0650, RUSTSEC-2026-0659), and `serde` 1.0.230 and `pin-project-lite` 0.2.19 in
place of yanked releases. The engine sends e-mail over SMTP only and sets no custom header
names or SMTP command arguments; SSH signs P-521 keys with SHA-512 digests, which the `p521`
advisories leave unaffected. The workspace now requires `lettre` 0.11.26 and `serde_json`
1.0.157 or later.
