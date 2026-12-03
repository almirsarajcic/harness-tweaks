<a name="chatgpt-desktop-tweaks"></a>
<a name="almirs-chatgpt-desktop-setup"></a>

# My ChatGPT desktop setup

This is the sidebar I use on signed build **28661 (`26.1111.71025`)**. Start with the [reusable recipe](../../workflows/create-desktop-tweak.md) to try one change in a fresh profile.

<a name="behaviors"></a>

## Choose what to enable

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

## Shared signed-runtime workflow

Use the [28661 build and launch commands](section-button/README.md#run-the-tweak-in-the-signed-renderer) and the [verification workflow](../../workflows/verify-recipe.md). See the [test record](section-button/verification.md) for native coverage and the [porting workflow](../../workflows/port-desktop-tweak.md) when the app changes.

<a name="open-the-local-tweaked-app"></a>
<a name="almirs-local-launchers"></a>

## My local launchers

[Demo and everyday setup](section-button/local-setup.md) · [Earlier packaged experiment on 30866](section-button/packaged-30866.md)
