---
date: 2026-12-27
type: fixed
impact: low
title: Help corrected for delivery states, message filters and the live transcript
area: Documentation
pr: 30
---
Nine help articles now match the console. Delivery states uses the names the console shows
(No acknowledgement, Closed, Written), and Messages says direction, message state and delivery
state are under More filters. Live transcript says each pane keeps the newest 1,000 segments,
and Connection says a lost connection keeps the pages with their last data under a banner.

## Technical notes

Also corrected: the button names Stop live transcript, Load older events and Save and apply;
the order in which the Channels and Endpoints lists drop columns on a narrow window; and the
Dashboard article, where only alerts carry a next step. The operating guides follow: the
acknowledgement level reads Written (`handed_off`), and troubleshooting no longer says pages are
dimmed while reconnecting. Specifications corrected in the same way: an AU source rejects host
requisition blocks (`S `, `SH`) without storing them, and an unpadded date token (`M`, `d`, `H`)
must be followed by a literal that is not a digit. No behavior changed.
