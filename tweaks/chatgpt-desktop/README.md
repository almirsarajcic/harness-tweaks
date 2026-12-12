<a name="chatgpt-desktop-tweaks"></a>
<a name="almirs-chatgpt-desktop-setup"></a>

# My ChatGPT desktop setup

This directory keeps the original combined setup for signed build **28661 (`26.1111.71025`)** and its later ports. The [behavior guide](behaviors.md) describes the current Codex setup independently of its build implementations. Start with the [reusable recipe](../../workflows/create-desktop-tweak.md) to try one change in a fresh profile.

<a name="behaviors"></a>

## Choose what to enable

The groups below describe the original 28661 implementation. For current expected behavior and build status, use the [behavior guide](behaviors.md).

Set `CHATGPT_TWEAK_SET` to a comma-separated list, such as `sidebar-rail,section-navigation`. Leave it unset to use the original combined setup.

| Group | Behavior |
| --- | --- |
| <a name="chat-row-actions"></a> [`chat-row-actions`](section-button/README.md) | Puts Copy and Section on chat rows and moves Fork and Project to the top of More. |
| <a name="section-navigation"></a> [`section-navigation`](section-button/section_navigation.py) | Ctrl+Option+1–9 selects or collapses a section. Ctrl+1–9 opens one of its chats. |
| <a name="multi-select"></a> [`multi-select`](section-button/multi_select.py) | Cmd-click selects rows for batch copy, move, or clear. Escape clears the selection. |
| <a name="sidebar-rail"></a> <a name="navigation-rail"></a> [`sidebar-rail`](section-button/sidebar_rail.py) | Puts Home, Scheduled, Plugins, and Images directly on the rail. |
| <a name="composer-mention-suggestions"></a> [`composer-mentions`](section-button/composer_mentions.py) | Shows local chats and installed plugins in the composer’s `@` picker. |
| <a name="your-dot-and-new-chat-shortcuts"></a> [`hide-dot-new-chat`](section-button/hide_your_dot.py) | Hides Your dot and maps Cmd+. to New chat. |
| <a name="prepared-base-actions"></a> [`base-actions`](section-button/project_base_actions.py) | Adds Base, Fork, and Refresh. Include `chat-row-actions` with this group. |

<a name="version-coverage"></a>

Build 38863 has a [Codex mode launcher](codex-mode/README.md) with isolated test results. Its version record owns implementation details and proof for that build.

## Shared signed-runtime workflow

Run the offline checks and open a disposable signed window. Use CuaDriver to exercise the native controls and confirm the results. Claude Code with standalone CuaDriver worked for my demo when Codex could not drive the window. [Build and launch](section-button/README.md#run-the-tweak-in-the-signed-renderer) · [Desktop UI testing](../../workflows/create-desktop-tweak.md#test-the-desktop-ui) · [Test coverage](section-button/verification.md)

<a name="open-the-local-tweaked-app"></a>
<a name="almirs-local-launchers"></a>

## My local launchers

[Demo and everyday setup](section-button/local-setup.md) · [Earlier packaged experiment on 30866](section-button/packaged-30866.md)
