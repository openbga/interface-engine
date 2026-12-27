<!-- Generated from changelog.d/ by `npm run changelog` in console/. Do not edit by hand:
     add or change a file in changelog.d/ instead (CONTRIBUTING.md, Changelog entries). -->

# Changelog

What changed in OpenBGA Interface Engine, grouped by release with unreleased changes on
top, then by impact. Types follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased (2026-11-12 to 2026-12-27)

### High impact

- **Security:** Security updates for email alerts and data processing (2026-12-15, [#26](https://github.com/openbga/interface-engine/pull/26))

  The engine uses updated components to send email alerts, read JSON and connect to SFTP servers.
  The way the engine uses them did not reach the affected code, so SFTP keys do not need to be
  replaced. No configuration changes are needed.

  Technical notes:

  The lockfiles select `lettre` 0.11.26 (RUSTSEC-2026-0665 through RUSTSEC-2026-0669),
  `serde_json` 1.0.157 (RUSTSEC-2026-0649, RUSTSEC-2026-0650 and RUSTSEC-2026-0659),
  `p521` 0.14.1 and `ecdsa` 0.17.1 (RUSTSEC-2026-0662 and RUSTSEC-2026-0675), and
  `serde` 1.0.230 and `pin-project-lite` 0.2.19 in place of yanked releases. The workspace
  requires `lettre` 0.11.26 and `serde_json` 1.0.157 or later. The engine sends email over SMTP
  only and sets no custom header names or SMTP command arguments; SSH signs P-521 keys with
  SHA-512 digests, which the `p521` advisories leave unaffected.

- **Security:** Safer e-mail notifications (2026-11-23)

  The component that sends alert e-mails was updated to fix reported security problems. A hostile
  or compromised mail server could fake replies, exhaust the engine's memory or interrupt sending,
  and some addresses could receive a message meant for another. No setting changes; notifications
  work as before.

  Technical notes:

  `lettre` 0.11.23 → 0.11.24 (RUSTSEC-2026-0560 to RUSTSEC-2026-0565) and `url` 2.5.8 → 2.5.9
  (RUSTSEC-2026-0592), in the engine and the console's lock files. The workspace now requires
  `lettre` 0.11.24 or later. The console also takes `cookie` 0.18.3 (RUSTSEC-2026-0594), a
  dependency of its desktop framework.

- **Added:** Read PDF reports and send them on as HL7 messages (2026-11-19)

  A message channel can now read laboratory reports published as PDF files from a folder or SFTP
  server. A template names the labels printed on the report; their values fill the outgoing HL7
  message, and the report itself can travel inside it. Reports a filter leaves out and reports
  that cannot be read can be moved to their own folders, set in the folder or SFTP endpoint editor
  under **After a file is read**. **Test with a PDF** in the channel
  editor shows what a template reads from a report and the message it would send, before you
  apply anything. A stored report shows as the text read from it, and its fields as the
  template reads them. A newborn screening template and mapping are included as presets.

  Technical notes:

  New source protocol `pdf_report` (text layer only, no OCR) with the template settings of
  configuration §7.7 (a `below` field's `phrase` −1 is the last phrase of its line); mappings read `field.<name>`, `report.pages` and `report.file_base64`.
  Folder and SFTP endpoints gain `filtered_directory` and `invalid_directory`. New text step
  `strip_suffix`; date formats accept the unpadded tokens `M`, `d` and `H`. Invalid PDF reports
  record a `reason_detail`; the message store migrates to schema version 11 when it opens. The
  test tool is the `test_pdf_report` management request and `packie pdf test`, audited as
  `pdf_report_test`. New dependency: `lopdf` (MIT).

- **Changed:** The product is now called OpenBGA Interface Engine (2026-11-17, [#3](https://github.com/openbga/interface-engine/pull/3))

  The engine and console carry the new name. Alert e-mail subjects, export files and installers use it
  too, so update any mail rules or scripts that look for the old names. The command, the service and
  the install folders keep their names.

  Technical notes:

  The product is OpenBGA Interface Engine (repository `openbga/interface-engine`, console OpenBGA
  Interface Engine Console). Alert e-mail subjects start `[Interface Engine <node>]`, exports are
  named `interface-engine-*`, installers `openbga-interface-engine-<version>-*`. Install folders,
  the `packie` command, service, group, variables and the Windows group `PACK-IE Operators` keep
  their names (see [install](docs/operations/install.md)).

- **Added:** Alerts by e-mail and webhook (2026-11-12)

  The engine can send its alerts by e-mail or to a webhook, choosing which severities go where.
  Settings, Notifications lists the targets and sends a test message; notifications never contain
  patient data.

  Technical notes:

  Bootstrap SMTP and webhook alert targets with severity selection, shared rate limiting, PHI-free
  operational content, secret references and a private-CA PEM bundle; `packie notify test`, audited
  as `notification_test`, and `notifications_failing` for failed deliveries.

- **Changed:** Applying a configuration needs a note, and field views are recorded (2026-11-12)

  Every configuration you apply now needs a short note saying why, and the version history shows who
  applied it and its verification. Viewing a message's parsed fields is a separate, recorded action.

  Technical notes:

  `packie config apply` requires `--note`; history includes applied-by and verification records.
  Original parsed fields are requested explicitly with `packie messages show --fields` and the view
  is audited.

- **Added:** Audit log of who did what, kept apart from message data (2026-11-12)

  Every operator action, every view of a message body or its fields and every identifier or text
  search is now recorded with the computer account that made it. Open Audit to filter, export and
  verify the log; `packie audit` does the same from the command line.

  Technical notes:

  OS identity from each management connection; separate append-only, hash-chained audit databases
  with yearly sealing, retention, daily/shutdown anchors and `packie audit list`, `export` and
  `verify`. Records cover operator actions, message body/field views and identifier/text searches.
  Audited commands/content views fail closed when their initial record cannot be written; message
  traffic continues. `audit_unavailable` alerts report failures.

- **Added:** Back up and restore the engine's data (2026-11-12)

  You can back up the message store, the audit log and the configuration in one consistent copy, by
  hand or on a daily schedule, and check or restore a backup later. Settings, Backup shows the last
  backup and offers Back up now; restore runs from the command line with the engine stopped.

  Technical notes:

  `packie backup create`, `verify`, `restore` and `status`; consistent store/body, audit and
  configuration snapshots with SHA-256 manifests, optional daily scheduling, backup-count retention
  and `backup_stale` alerts. Restore requires a stopped engine and preserves replaced state in a
  pre-restore directory; secret values are excluded.

- **Added:** Calculations, presets and more protocol settings for instrument channels (2026-11-12)

  Mappings can now calculate exact values, build text, add records and check preconditions, and
  ready-made presets fill in the settings and mappings for common instrument layouts. The channel
  editor shows each preset's values and a preview before you save.

  Technical notes:

  Exact-decimal calculations, text steps, appended records, `require` preconditions and `for_each`
  modes in mappings; six connector presets and seven mapping presets for common instrument layouts,
  with console editors and previews; ASTM `enq_attempts`, `busy_retry_ms`, `sample_id_path` and
  frames up to 64,000 characters; AU `test_code_digits`; HL7 `require_end_cr`, `ack_message_types`
  and `reply_type` for order responses. Specimen identifiers (ASTM O-4, HL7 SPM) reach receipt
  metadata and search.

- **Added:** Configuration changes carry a note, an author and a verification sign-off (2026-11-12)

  Applying a configuration now records who applied it and why, and its verification can be signed
  off with the account, the time and a reference. Settings, Versions shows each version with these
  records, and every version is kept unless you set a limit.

  Technical notes:

  Attributed configuration records, required apply notes, verification sign-offs with
  account/time/reference and `packie config verify`; versions retained without limit by default,
  with audit-retention protection when count pruning is configured.

- **Added:** Message content is hidden when the console is left idle (2026-11-12)

  After a period without activity, 15 minutes unless you change it, the console hides message content
  and searched identifiers until you return and choose to show them again. Set the period in Settings,
  Privacy.

  Technical notes:

  Idle protection conceals message content and searched identifiers until the operator returns.

- **Changed:** On Windows, members of PACK-IE Operators can manage the engine (2026-11-12)

  Besides administrators, members of the local PACK-IE Operators group can now use the console and the
  command line on Windows. Installing the service creates the group and adds the installing account;
  add other operators to it.

  Technical notes:

  Windows management access now uses the local `PACK-IE Operators` group besides SYSTEM and
  Administrators. Default `ipc.group: "packie"` selects this group; service installation creates it
  and adds the installing account. Unix continues to use the `packie` group by default.

- **Added:** Transmission reports and message exports (2026-11-12)

  Show, for a period, what each destination received and how it acknowledged it, and save the report
  as CSV or JSON. Messages can also be exported with filters. Both are recorded in the audit log, and
  their files can contain patient data.

  Technical notes:

  `packie messages verify` produces per-destination transmission summaries and CSV/JSON reports with
  original/transformed hashes, ACK level/code and the ACK's own control id; `packie messages export`
  writes filtered CSV/JSON Lines with optional original bodies. Both are attributed and audited;
  outputs can contain PHI.

### Medium impact

- **Fixed:** Editing a channel with many mapping rules no longer freezes the console (2026-12-15)

  The channel editor stayed responsive only for small channels. With dozens of mapping rules it
  paused about once a second, scrolled unevenly, and lagged on each key typed into the change
  note when saving a new version. It now stays responsive while you scroll, edit fields and
  write the change note.

  Technical notes:

  The live endpoint states now update only the endpoint pickers, not the whole form, and the
  change note's text no longer renders the form behind the review dialog. No configuration,
  engine or command line behavior changes.

- **Fixed:** HL7 messages and acknowledgements state their time zone (2026-12-01)

  HL7 messages the engine creates, and the acknowledgements it sends, now give their time in the
  computer's time zone with its offset from UTC. Before, the time was UTC without an offset, so
  a receiving system read it as the sender's local time and placed the message hours off.

  Technical notes:

  Generated MSH-7 (new HL7 messages built by a mapping from another protocol, and the engine's
  ACKs and order responses) is `yyyyMMddHHmmss±ZZZZ`, for example `20261130100404-0800`, instead
  of UTC `yyyyMMddHHmmss`. Receivers that accept only 14 digits in MSH-7 need to accept the
  standard offset. File names are unchanged: `{date}` and `{time}` stay UTC.

- **Fixed:** Multi-page newborn screening reports and dates without a time are read (2026-11-25)

  The newborn screening report preset now reads reports that run to two or more pages, where
  the footer repeats the date of birth without its time, and reports that print the date of
  birth or the collection date without a time. Such reports were refused as not matching the
  template; now the HL7 message carries the date alone when the report prints no time.

  Technical notes:

  New PDF template field setting `first_page_only` (default `false`): the field is read on
  page 1 only. Profile `pdf_newborn_screening_report`: `dob` has `first_page_only: true`;
  `dob` and `collected` are `type: date` with formats `M/d/yyyy HH:mm` and `M/d/yyyy`.
  Mapping `pdf_newborn_screening_to_hl7_oru`: PID-7, OBR-7 and SPM-17 are written as
  `yyyyMMddHHmm` when the value has a time, otherwise `yyyyMMdd`. Channels created from the
  earlier presets keep their settings; apply the presets again or make the same edits.

- **Changed:** PDF reports are filed by date inside their outcome folders (2026-11-24)

  When a PDF report channel moves an incoming PDF after reading it, the engine now places the
  file inside a `YYYY/MM/DD` date folder (using the host computer's local date when the report
  was received) under the configured processed, filtered or unreadable folder — for example
  `processed/2026/11/24/report.pdf`. The configured folder names stay the same, and the date
  folders are created automatically on both local folders and SFTP servers.

  Technical notes:

  Applies to `pdf_report` sources with `on_consumed: move` on `folder` and `sftp` endpoints,
  using the message's `received_at` converted to the host's local calendar date
  (`<outcome_directory>/YYYY/MM/DD`). Delimited file sources are unchanged.

- **Fixed:** SFTP endpoints connect to servers with RSA host keys (2026-11-24)

  SFTP endpoints now connect to servers that identify themselves with an RSA host key, including
  older 1024-bit keys, and sign in with RSA private keys. Before, such a server failed at connect
  with "Wrong server signature". Pin the server's `SHA256:` fingerprint as for any other key.

  Technical notes:

  The engine's SSH library is built with RSA support: `russh` 0.65.1 → 0.65.4 with its `rsa`
  feature, which adds `rsa` 0.10.0, `pkcs1` 0.8.0 and `crypto-primes` 0.7.2 (MIT or Apache-2.0)
  and takes `ssh-key` 0.7.0-rc.12. `rsa` 0.10.0 is the release that fixes RUSTSEC-2023-0071.

- **Fixed:** Files are received when the engine takes them (2026-11-20)

  A message read from a file (a delimited file or a PDF report) was recorded as received at the
  file's last-modified time. An older file dropped into a folder today appeared days back on the
  Messages page, and retention could remove it almost at once. Such messages are now received at
  the moment the engine takes the file. Files are still read oldest first.

- **Added:** Write HL7 messages as files to a folder or SFTP server (2026-11-19)

  A message channel can now deliver HL7 messages as files: each message becomes one file in a
  folder or on an SFTP server, for receivers that collect HL7 files instead of accepting a
  network connection. You choose the file name pattern and the header fields the messages
  carry. Messages received over HL7 can be written unchanged; others are built by a mapping,
  such as the newborn screening preset for PDF reports.

  Technical notes:

  New destination protocol `hl7_file` on `folder` and `sftp` endpoints (configuration §7.8):
  `file_name`, `on_exists` (`suffix`, `overwrite`, `fail`), the HL7 header fields and
  `max_message_bytes`. The highest acknowledgement level is `handed_off`. A destination without a
  mapping may use `hl7_file` for an `hl7_mllp` source. The newborn screening mapping preset now
  targets `hl7_file`.

- **Fixed:** Messages show the configuration version in effect after an in-place change (2026-11-17, [#5](https://github.com/openbga/interface-engine/pull/5))

  After a channel change that applied without a restart, new messages and the channel's status kept
  showing the version the channel started with. They now show the version in effect, matching their
  deliveries.

  Technical notes:

  New messages, the channel snapshot and bridge tap observations read the configuration version of
  the definition in effect; the snapshot's `config_version` follows in-place updates.

- **Added:** See what changed in What's new (2026-11-17)

  The What's new button in the console's top bar lists the changes to the engine and the console,
  newest first and most important first, and marks the ones you have not seen yet.

  Technical notes:

  The list is built from the entry files in `changelog.d/`, which also generate `CHANGELOG.md`
  (`npm run changelog` in `console/`). It ships with the console; nothing is fetched. Which changes
  you have seen is remembered by the console on this computer.

- **Fixed:** Backups, exports and reports are more dependable (2026-11-12)

  Fixed problems in backup restore, exports that continue over several runs, the order of the
  configuration history and the totals of transmission reports. File output keeps to its size limit,
  and endpoint tests no longer take a serial port another channel holds.

  Technical notes:

  Transactional backup restore, exclusion of secret values from backups, audited export
  continuations, configuration-history ordering and transmission report totals/truncation.
  Delimited-file output respects its configured size limit, and endpoint checks respect exclusive
  serial-port ownership.

- **Changed:** Bridge recordings are kept for 30 days by default (2026-11-12)

  Recorded bridge traffic is now removed after 30 days unless you set another limit, so recordings no
  longer grow without bound.

  Technical notes:

  Bridge recordings use `tap.retention`, defaulting to 30 days with no count limit. The retention
  run purges observations beyond either limit; `retention_unbounded` warns only when recording is
  enabled and neither limit is set.

- **Added:** Compare two configuration versions field by field (2026-11-12)

  See exactly what differs between two saved versions, the active configuration or a configuration
  file before you apply it.

  Technical notes:

  `packie config diff` compares saved versions, active configuration and runtime files field by
  field; `packie config export` aliases the active JSON export.

- **Added:** Find serial ports and test an endpoint before you rely on it (2026-11-12)

  The engine lists the serial ports this computer has, with their USB details and what already uses
  them. Test an endpoint's settings, saved or not, and see each step's result without sending any
  data.

  Technical notes:

  `packie endpoints list-serial` shows OS ports, USB details and configured use; `packie endpoints
  test` checks saved or unsaved serial, TCP, folder and SFTP settings without sending application
  data, with per-step results and `endpoint_test` audit records.

- **Added:** Guides for validation, go-live and daily operation (2026-11-12)

  The documentation now includes a validation record, a go-live checklist and procedures for audit
  review, backup and restore, change control and downtime, with guides for notifications, endpoint
  tests and transmission evidence.

  Technical notes:

  Laboratory safeguards crosswalk, validation record and go-live checklist; audit review,
  backup/restore, change-control and incident/downtime operating procedures; notification
  setup/recovery, endpoint discovery/tests and transmission/export evidence.

- **Changed:** Messages are stored and delivered several times faster (2026-11-12)

  The engine stores about 2,450 messages a second across 50 channels, up from 525, and each message is
  saved in well under a tenth of a second.

  Technical notes:

  Measured durable throughput improved from 525 to about 2,450 messages/s across 50 channels, with
  commit p99 reduced from 130–293 ms to 43–47 ms. One-channel throughput improved from 467 to about
  1,250 messages/s; idle CPU measured 1.8 % of one core.

- **Fixed:** More reliable recovery and delivery (2026-11-12)

  Fixed problems with shutting down during startup, back-to-back ASTM transfers, HL7 sessions that
  stop answering and recovery after a restart. Protocol settings and acknowledgement rules now hold
  through delivery and recovery.

  Technical notes:

  Early shutdown during startup, consecutive ASTM transfers, unresponsive HL7 sessions, retention
  races and retry of startup reconciliation. Protocol settings and acknowledgement policies remain
  consistent through delivery and recovery.

- **Changed:** Resending an older revision of a message is refused unless you confirm it (2026-11-12)

  When a newer revision of a message exists, resending the older one is refused by default, from the
  console and the command line. You can still override it explicitly, and the override is recorded in
  the audit log.

  Technical notes:

  Resending a superseded revision is refused by default in both modes. The explicit
  `--superseded-ok` override is audited and remains separate from duplicate-risk confirmation.

### Low impact

- **Fixed:** Help corrected for delivery states, message filters and the live transcript (2026-12-27, [#30](https://github.com/openbga/interface-engine/pull/30))

  Nine help articles now match the console. Delivery states uses the names the console shows
  (No acknowledgement, Closed, Written), and Messages says direction, message state and delivery
  state are under More filters. Live transcript says each pane keeps the newest 1,000 segments,
  and Connection says a lost connection keeps the pages with their last data under a banner.

  Technical notes:

  Also corrected: the button names Stop live transcript, Load older events and Save and apply;
  the order in which the Channels and Endpoints lists drop columns on a narrow window; and the
  Dashboard article, where only alerts carry a next step. The operating guides follow: the
  acknowledgement level reads Written (`handed_off`), and troubleshooting no longer says pages are
  dimmed while reconnecting. Specifications corrected in the same way: an AU source rejects host
  requisition blocks (`S `, `SH`) without storing them, and an unpadded date token (`M`, `d`, `H`)
  must be followed by a literal that is not a digit. No behavior changed.

- **Fixed:** Help corrected for filters, applying a channel change and HL7 files (2026-12-13, [#22](https://github.com/openbga/interface-engine/pull/22))

  Three help articles now match the engine. Filters and pass-through says a missing field also
  satisfies "is not one of", and HL7 files says the size limit applies to a mapped message.
  Channel editor says a changed bridge restarts unless only its label changed: filters, mappings,
  retry policy and retention apply in place for message channels only.

  Technical notes:

  The Channel editor article now names the Filters and pass-through article by its title.
  Specifications corrected in the same way: the shipped PDF newborn screening mapping does not
  write `PID-3.4`, `ORC-23` or `OBR-17` and requires only the embedded report (`OBX-5.5`); a
  mapped message over `max_message_bytes` fails an `hl7_file` delivery with `transform_error`
  and is not sent by an `hl7_mllp` destination; `operator.command` log lines also carry
  `test_pdf_report`. No behavior changed.

- **Security:** SFTP connections use an updated signature component (2026-12-01)

  A cryptography component used by SFTP endpoints was updated for a reported security problem.
  The engine's builds never used the affected code path, so no SFTP connection was at risk. No
  setting changes; SFTP works as before.

  Technical notes:

  `curve25519-dalek` 5.0.0 → 5.1.0 (RUSTSEC-2026-0620), reached through `russh` and
  `ed25519-dalek`. The advisory affects only the AVX-512 backend, which needs an explicit
  `curve25519_dalek_backend` cfg or AVX-512 target features; the release builds set neither.

- **Fixed:** Help and operator guides corrected where they disagreed with the engine (2026-11-22, [#11](https://github.com/openbga/interface-engine/pull/11))

  The Connection to the engine help article now gives the console's actual reconnection timing: a
  first retry after about half a second, doubling to about 5 seconds. Statements in the operator
  guides that the engine contradicts were corrected in the same way.

  Technical notes:

  Operator guide corrections: the macOS daemon's error log is
  `/Library/Logs/Positive ACK/launchd.stderr.log`; the Messages text filter searches identifiers
  and message type, never bodies; a truncated transmission CSV ends with a `# truncated:` line and
  the report's totals cover the whole period; an export with `--bodies` stops with an error when an
  original cannot be read; `max_frame_chars` accepts 64–64,000; an AU class A destination and an
  HL7 destination with `ack_mode: none` reach `handed_off` at most. No behavior changed.

- **Fixed:** Configuration fixes (2026-11-12)

  Signing off a verification no longer crashes, a configuration with extra text after it is rejected,
  and retry multipliers keep their exact value when saved.

  Technical notes:

  Verification sign-off no longer crashes; validation rejects trailing JSON text, and retry
  multipliers retain their precision when configuration is saved.

- **Added:** Long-running endurance and fuzz testing (2026-11-12)

  The engine was run for hours under crashes, full storage, destination outages and configuration
  changes without losing or duplicating a message, and its message readers are fuzz-tested every week.

  Technical notes:

  Chaos soak harness covering crashes, blocked storage, destination outages and configuration
  changes. A one-hour run handled 64,870 messages and an eight-hour run 565,791; after the two
  defects the long run exposed were fixed, a four-hour run handled 284,941. No run lost or
  duplicated a message. Twelve fuzz targets each ran clean for at least ten minutes after an
  allocation defect was fixed, with weekly fuzz runs configured in CI.

- **Changed:** Retention keeps an earlier revision a kept message still refers to (2026-11-12)

  Cleaning up old messages no longer removes an earlier revision while a newer, retained revision
  still refers to it.

  Technical notes:

  Retention keeps an earlier revision while a retained revision references it.

## 0.1.0 (2026-11-12)

### High impact

- **Added:** ASTM, AU, HL7 v2 and delimited files (2026-11-12)

  Channels can receive and send ASTM, AU400/AU640 and HL7 v2 messages, with acknowledgements, and read
  and write delimited files.

  Technical notes:

  ASTM framing and record codecs with receive and send drivers; AU400/AU640 fixed-width messages;
  HL7 v2 parsing, MLLP and original/enhanced acknowledgements; templated delimited-file reading and
  writing, with synthetic conformance fixtures.

- **Added:** Bridge and message channels over serial, TCP, folders and SFTP (2026-11-12)

  Bridge channels pass bytes straight between two endpoints, with a live transcript to watch the
  traffic. Message channels store each message before acknowledging it, filter and map it, and deliver
  it to one or more destinations with retries.

  Technical notes:

  Serial, virtual serial, TCP client/listener, folder and SFTP transports; bidirectional byte
  bridges with bounded buffers, pairing, reconnect, pause/resume and a live traffic transcript (one
  viewer, bounded, never stored); message channels with receipt-before-ACK, destination retries,
  duplicate detection, startup reconciliation, resend with a reason, declarative filters, mappings
  and code tables checked when a configuration is validated.

- **Added:** Command line for running and managing the engine (2026-11-12)

  The `packie` command starts the engine, shows its status, pauses and restarts channels, finds and
  resends messages, follows the logs, applies configuration, stores secrets and installs the service.
  Every command can also answer in JSON for scripts.

  Technical notes:

  `packie run`, `status`, `channels` (pause, resume, restart), `messages` (list, show, resend,
  close), `logs` (with `--follow`), `config` (show, validate, apply, history), `secrets` and
  `service` (install, uninstall, start, stop, status), with `--json` output and exit codes for
  scripts.

- **Added:** Desktop console for the engine (2026-11-12)

  The console shows the dashboard, channels, endpoints, messages, logs, alerts and settings, edits the
  configuration with version history, and has help on every page.

  Technical notes:

  Tauri 2 and React desktop application attached over local IPC; dashboard, channels, endpoints,
  messages, logs, alerts, settings, configuration editors, version history and page help; browser
  mock mode and generated TypeScript IPC types.

- **Added:** Every message is stored and can be searched (2026-11-12)

  The engine keeps each message as received and as delivered, with every delivery attempt, and you can
  search them. Old messages are removed on a schedule, never while work on them is unfinished.

  Technical notes:

  Bundled SQLite WAL store with one writer, original and transformed bodies, delivery attempts,
  message search, retention that preserves unresolved work, and migrations. If the store cannot be
  opened the engine starts degraded, keeps bridges running and retries.

- **Added:** Installers for Windows, macOS and Linux (2026-11-12)

  Each installer puts the engine in place and starts its service. The Windows and macOS installers
  include the console; the Linux package has the engine only.

  Technical notes:

  Windows NSIS installer, macOS package and Linux engine Debian package, each installing and
  starting the service; CI checks and a manually dispatched release-build workflow that includes a
  reproducible-build check of the engine on Linux and macOS.

  Known limitations: installers are unsigned and macOS packages are not notarized. Windows and Linux
  installer qualification remains pending; see [packaging/VERIFY.md](packaging/VERIFY.md). The Linux
  engine package does not include the console.

- **Added:** Management stays on the lab computer and secrets stay out of files (2026-11-12)

  Only accounts on the engine's own computer that are allowed to manage it can reach it. Passwords
  and other secrets are kept in the operating system's key store or a file only the service can
  read, never in logs, and listening endpoints accept only the peers you allow.

  Technical notes:

  Management interface limited to the local computer (socket group `packie`, pipe access control
  list); state and log directories private to the service account; secrets in the OS key store or an
  owner-only file and never in logs; listener peer allowlists.

- **Added:** The engine runs as a service on Windows, macOS and Linux (2026-11-12)

  The engine runs in the background as an operating-system service, or in a terminal, and the console
  and the command line manage it from the same computer. It keeps logs and raises alerts for
  endpoints, deliveries, storage, disk space and configuration.

  Technical notes:

  Rust engine that runs as an OS service (Windows service, launchd, systemd) or in a console, one
  instance per state directory. Local management over a Unix socket or Windows named pipe, validated
  and versioned configuration applied per channel, structured logs with a bounded in-memory ring,
  snapshots, and alerts for endpoint, delivery, storage, disk and configuration conditions.

### Medium impact

- **Added:** Operator, contributor and developer documentation (2026-11-12)

  Guides cover installing, configuring a first channel, running and monitoring the engine and
  troubleshooting, alongside the requirements and behavior specifications.

  Technical notes:

  Requirements, architecture, decisions, behavior specifications, acceptance criteria, simulator
  scenarios and benchmarks, operator guides, contributor and developer guides, security policy and
  installer verification checklist.

  Known limitation: serial scenario execution requires Linux pseudo-terminals and is skipped on
  macOS.
