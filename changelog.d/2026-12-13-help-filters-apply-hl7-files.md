---
date: 2026-12-13
type: fixed
impact: low
title: Help corrected for filters, applying a channel change and HL7 files
area: Documentation
pr: 22
---
Three help articles now match the engine. Filters and pass-through says a missing field also
satisfies "is not one of", and HL7 files says the size limit applies to a mapped message.
Channel editor says a changed bridge restarts unless only its label changed: filters, mappings,
retry policy and retention apply in place for message channels only.

## Technical notes

The Channel editor article now names the Filters and pass-through article by its title.
Specifications corrected in the same way: the shipped PDF newborn screening mapping does not
write `PID-3.4`, `ORC-23` or `OBR-17` and requires only the embedded report (`OBX-5.5`); a
mapped message over `max_message_bytes` fails an `hl7_file` delivery with `transform_error`
and is not sent by an `hl7_mllp` destination; `operator.command` log lines also carry
`test_pdf_report`. No behavior changed.
