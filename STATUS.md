# OpenBGA Interface Engine status

OpenBGA Interface Engine 0.2.0 is available as [source code](CONTRIBUTING.md#build).
No release has been published. The installers are unsigned. The project has tested the
software only with synthetic data and has not validated it for clinical use.

Before you try the [serial bridge or ASTM-to-HL7 example](docs/operations/first-channel.md),
check the [test results for your platform](#verified) and the [known limitations](#known-limitations).
The [remaining work](#remaining) includes packaging and tests of PDF report delivery.

## Built

Version 0.2.0 implements the [version 1 feature set](docs/requirements.md#version-1) and
the [access and recordkeeping requirements](docs/requirements.md#compliance-and-hardening-phase-1-version-020).
See the [changelog](CHANGELOG.md) for changes and the [specifications](docs/spec/) for
details of each feature.

| Area | What you can do |
| --- | --- |
| Engine | Run the engine as a service on Windows, macOS or Linux. Manage it on the same computer from the desktop console or command line. |
| Protocols | Exchange ASTM and AU400/AU640 messages with analyzers, send and receive HL7 v2 messages over MLLP, or read and write delimited files. |
| Bridge channels | Pass data unchanged between serial, virtual serial and TCP connections. Recording is optional. |
| Message channels | Start with an instrument preset or define filters, code mappings and calculations. The engine stores incoming messages and tracks delivery separately for each destination. |
| Console | [Find a result by specimen ID](docs/operations/running-and-monitoring.md#find-and-inspect-messages), check replies and resend to a selected destination. Edit settings with help available on each page. |
| Records | Use the hash-chained audit log to see which account made a change. Record sign-offs and export transmission reports. |
| Operations | Set up email or webhook alerts, schedule backups and restore from the command line. |
| Packaging | Build an NSIS installer for Windows, a macOS package for the engine and console, or a Debian package for the engine. |

## Verified

These results were recorded on 2026-11-12, before work on PDF reports. See the
[latest automated checks](https://github.com/openbga/interface-engine/actions/workflows/ci.yml)
for subsequent changes.

| Check | Result |
| --- | --- |
| Rust workspace (format, Clippy with `-D warnings`, tests) | 1,120 tests passed on macOS. CI passed on Linux, Windows and macOS. |
| Simulator scenarios | 30 of 30 on Linux; 29 on macOS, where the serial scenario needs Linux pseudo-terminals |
| Console | 2,371 unit and component tests, 444 browser journeys |
| Acceptance ([criteria](docs/spec/acceptance.md)) | 135 pass, 0 fail, 1 partial (H-01, the desktop window at an unlocked session) |
| Fuzzing | 12 targets; weekly CI run ([fuzz/README.md](fuzz/README.md)) |
| Endurance | 8-hour chaos soak: 565,791 messages, none lost or duplicated, two defects found and fixed. 4-hour soak on the fixed engine: 284,941 messages, none lost or duplicated, memory flat |
| Performance | 50 channels at about 2,450 messages/s durable with commit p99 under 50 ms; one channel about 1,250 messages/s |
| Dependencies | `cargo deny` (licenses, advisories, sources) passed for the engine and the console backend. |

| Platform | Verified | Not verified |
| --- | --- | --- |
| macOS (arm64) | Package installs; system daemon runs; console attaches | Restart after kill, stop on a configuration error, start at boot, uninstall ([VERIFY.md](packaging/VERIFY.md) M5, M5a, M6); the desktop-window checklist ([MANUAL.md](console/e2e/MANUAL.md)) |
| Linux (Ubuntu 24.04 arm64) | Debian package install, upgrade, remove and purge; service at boot; serial over pseudo-terminals; reproducible engine build | x86_64; physical serial hardware |
| Windows | Builds, lints and passes its tests in CI | The installer and every installed-service check ([VERIFY.md](packaging/VERIFY.md) Windows section): service, pipe permissions, operators group, attribution |

## Remaining

### Before a binary release

- Ship `LICENSE` and third-party license notices with every artifact. Only the Debian package
  carries `LICENSE`; no artifact carries the notices that the MIT, Apache-2.0, ISC, BSD and
  CDLA-Permissive dependencies require.
- Sign the installers and notarize the macOS package.
- Run the unverified platform checks in the table above.
- Package the console for Linux.

### In progress

**PDF reports to HL7.** You can preview how the engine converts a synthetic PDF report to
an HL7 message without sending it. Choose **Test with a PDF…** in the console or use
[`packie pdf test` with a destination](docs/operations/running-and-monitoring.md#discover-and-test-endpoints).
The reader needs a PDF with a text layer. It cannot read an image-only scan.

The [PDF report reader](docs/spec/pdf-reports.md) uses a template to find labeled fields.
It includes a sample template and mapping for one newborn screening report layout.
When a required field is missing, the engine records the reason and marks the report invalid.
You can inspect the extracted text and fields, edit the template and choose **Test against
the current template**. A channel can sort reports into separate folders by outcome and
write one HL7 message per file to a folder or SFTP server.

The simulator scenarios for [acceptance checks E-08 through E-14](docs/spec/acceptance.md#6-protocols)
remain open. Testing with the health information exchange still needs a choice of SFTP
or MLLP, access to the report folder and confirmation of the panel codes.

### Planned

**Multiple languages.** The interface (screens, messages and notifications) is in English.
Planned are the ten most widely spoken languages by total speakers
([Ethnologue 200, 2026 edition](https://www.ethnologue.com/insights/ethnologue200/)):
English, Mandarin Chinese, Hindi, Spanish, Standard Arabic, French, Bengali, Portuguese,
Indonesian and Urdu, with right-to-left layout for Arabic and Urdu.

### Known limitations

- Instrument presets are built from published interface documentation and synthetic tests;
  none is qualified on an instrument ([configuration](docs/spec/configuration.md) §7.6).
- The console's service-start button does not elevate; restore is CLI only.
- Benchmark and soak probes are unavailable on Windows.
- Audit log details carry operator notes and searched identifiers by design; treat the audit
  log as PHI. `packie secrets set` needs a running engine.
- The CAP checklist citations in the [compliance guide](docs/operations/compliance.md) use the
  2016 edition; [compliance-sources.md](docs/operations/compliance-sources.md) marks the
  sources that were not read in their current edition.

### Considered and not built

| Item | Today |
| --- | --- |
| Re-hash stored bodies in the transmission report and raise an alert on a mismatch | Bodies are hash-checked when read; the report does not re-check them |
| Side-by-side original and transformed view | The console shows one body at a time |
| Audit entries linked from a message's detail | The audit list filters by object type and object id |
| Audit chain anchor in the Windows event log | The anchor is an engine log event (`audit.anchor`) |
| Audit record for accepted management connections | Refused connections are audited (`access_refused`) |
| Export of selected messages by id, with a manifest | Export is by filter, as CSV or JSON Lines |
| A separate OS group for viewing message content | One management group (`ipc.group`) |

Deferred features (scripting, FHIR, TLS on MLLP/TCP, terminal UI, remote management, HTTP
endpoints, fan-in) are listed in [decisions](docs/decisions.md#deferred).
