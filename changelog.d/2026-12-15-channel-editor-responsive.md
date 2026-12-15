---
date: 2026-12-15
type: fixed
impact: medium
title: Editing a channel with many mapping rules no longer freezes the console
area: Channels
link: /channels
---
The channel editor stayed responsive only for small channels. With dozens of mapping rules it
paused about once a second, scrolled unevenly, and lagged on each key typed into the change
note when saving a new version. It now stays responsive while you scroll, edit fields and
write the change note.

## Technical notes

The live endpoint states now update only the endpoint pickers, not the whole form, and the
change note's text no longer renders the form behind the review dialog. No configuration,
engine or command line behavior changes.
