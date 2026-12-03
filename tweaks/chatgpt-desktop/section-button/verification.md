# Verification for build 28661

The [offline check](README.md#run-the-tweak-in-the-signed-renderer) rebuilt all 20,153 archive entries and passed 24 regression tests. The [selection test](test_tweak_sets.py) checked exact matches and JavaScript syntax for 127 supported combinations. Native coverage comes from the signed isolated demo using disposable data.

## Current 28661 verification

| Behavior | Verified in the signed demo | Still open |
| --- | --- | --- |
| Chat-row actions | Local Work hover, exact link copy, Section move and restore, More order, and a temporarily pinned project chat. | Cloud and remote rows. |
| Section navigation | Ctrl+Option to expand or collapse a section, Ctrl+number to open a chat, and simulated Control release to hide the badge. | Physical modifier holds, hardware numpad, live IME, and ChatGPT mode. |
| Multi-select | Two Local Work chats, copy in selection order, group move and clear, and restored placements. | Mixed, cloud, and remote selections. |
| Your dot and New chat | Cmd+. opens the composer and preserves the existing draft when returning. | Physical Command hold and signed-in opt-out. |
| Navigation rail | All four destinations open in ChatGPT and Codex modes. Projects remains available from More. | Explicit accessibility-label check. |
| <a name="composer-mention-verification"></a> Composer mentions | Local chat and plugin suggestions in Chat and Work. Selecting a chat inserts the appropriate reference in each composer. | Broader live result and keyboard coverage. |
| <a name="local-base-prompt-and-fork-verification"></a> <a name="project-specific-fork-menu-proposal"></a> Prepared bases | Local setup and Refresh drafts, saved v1–v3 titles, persistent project assignment, and separately verified workflow and task forks. | Automatic cloud naming, live remote/project combinations, and the five-control layout at a second width. |

When changing an option, launch a fresh isolated instance and test what it controls before using the everyday profile. Keep exact paths and chat IDs in the private fixture record. [Verification workflow](../../../workflows/verify-recipe.md)

## Porting checks

| Behavior | What to trace on stock |
| --- | --- |
| Section and Copy | The native `move-to-custom-section` action, checked state, clipboard callback, and saved chat identity. |
| Multi-select and keyboard | Both menu entry points, selection reset, composer focus, and fallback when no section is selected. |
| Base and Fork | Native project assignment, working folder, parent checkpoint, and unsent composer draft. |
| Mentions | Result filtering and insertion in both composers, plus attachment access. |
| Rail and New chat | Native destination and composer callbacks, including draft preservation. |

## 2 December continuous retakes

The footage shows the Section and group moves, keyboard navigation, project and workflow forks, and Work mention insertion. Both fork starters remain unsent. [Detailed test and capture record](https://github.com/almirsarajcic/harness-tweaks/blob/4b3745f/tweaks/chatgpt-desktop/section-button/README.md#2-december-continuous-retakes)
