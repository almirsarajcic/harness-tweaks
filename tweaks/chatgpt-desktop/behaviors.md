# ChatGPT desktop behavior guide

This page describes what I want the Codex desktop setup to do. Build-specific code, commands, and test results live in each [version record](#version-records). Check the stock app before porting a behavior; built-in controls can make a tweak unnecessary.

## Current Codex setup

| Behavior | Expected result | Build 38863 |
| --- | --- | --- |
| Open in Codex mode | Start on the Codex home screen without the mode switcher. | Verified in isolated profile. |
| Keep the sidebar useful | Hide Dot and Space; keep Scheduled and Plugins available. Let stock Customize sidebar manage destinations it already exposes. | Verified; stock destinations are shown in the [sidebar capture](assets/sidebar-38863.png). |
| Start a chat | Cmd+. opens a new local draft. New drafts use GPT-6 Luna with Low reasoning unless I choose another setting. | Verified, including saved turn context and restart. |
| Work with local chats | Copy a chat link, assign or clear its section, open row actions, and branch an eligible base chat. | Verified in isolated profile. |
| Select several chats | Cmd-click local chat rows to copy, move, or clear their sections; Escape clears the selection. | Verified in isolated profile. |
| Navigate sections | Ctrl+Option+1–9 selects or collapses a section; Ctrl+1–9 opens a chat in the selected section. | Verified, including restart persistence. |
| Reference local work | The typed @ picker finds local chats and installed plugins while keeping the slash menu available. | Verified in isolated profile. |
| Keep row titles readable | Row controls should not cover the chat title. | Build 38863 reserves space on hover; compare the saved capture with stock when changing the layout. |

Prepared workflow bases, role-specific forks, and Refresh are optional experiments now. I rely more on skills for those workflows, so they are lower priority. Keep their prior work and records available, but don't treat them as required behavior for the current setup.

The older [combined setup](README.md) documents the 28661 groups and their original implementation. Its Home and Images rail additions are historical; use the Codex build record to see what the current app exposes.

## Version records

- [Build 40556 Codex mode](codex-mode/40556.md): current launcher support and isolated verification.

- [Build 38863 Codex mode](codex-mode/README.md): earlier implementation, launcher, rollback, stock fingerprint, and isolated verification.
- [Build 36969](section-button/preview-36969.md): local row actions, New chat, and local multi-select.
- [Build 33981](section-button/preview-33981.md): earlier local row-action preview.
- [Build 28661](section-button/README.md): original combined implementation and its [verification record](section-button/verification.md).

For a new build, follow the [desktop porting workflow](../../workflows/port-desktop-tweak.md), starting with this behavior guide and then the latest verified version record.
