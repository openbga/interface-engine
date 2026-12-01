---
date: 2026-12-01
type: security
impact: low
title: SFTP connections use an updated signature component
area: Endpoints
---
A cryptography component used by SFTP endpoints was updated for a reported security problem.
The engine's builds never used the affected code path, so no SFTP connection was at risk. No
setting changes; SFTP works as before.

## Technical notes

`curve25519-dalek` 5.0.0 → 5.1.0 (RUSTSEC-2026-0620), reached through `russh` and
`ed25519-dalek`. The advisory affects only the AVX-512 backend, which needs an explicit
`curve25519_dalek_backend` cfg or AVX-512 target features; the release builds set neither.
