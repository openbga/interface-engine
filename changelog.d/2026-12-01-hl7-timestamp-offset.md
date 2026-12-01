---
date: 2026-12-01
type: fixed
impact: medium
title: HL7 messages and acknowledgements state their time zone
area: Channels
---
HL7 messages the engine creates, and the acknowledgements it sends, now give their time in the
computer's time zone with its offset from UTC. Before, the time was UTC without an offset, so
a receiving system read it as the sender's local time and placed the message hours off.

## Technical notes

Generated MSH-7 (new HL7 messages built by a mapping from another protocol, and the engine's
ACKs and order responses) is `yyyyMMddHHmmss±ZZZZ`, for example `20261130100404-0800`, instead
of UTC `yyyyMMddHHmmss`. Receivers that accept only 14 digits in MSH-7 need to accept the
standard offset. File names are unchanged: `{date}` and `{time}` stay UTC.
