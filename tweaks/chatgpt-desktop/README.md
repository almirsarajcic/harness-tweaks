# Almir's ChatGPT desktop setup

This is the sidebar setup shown in the Note. It targets OpenAI-signed build **28661 (`26.1111.71025`)** and applies build-specific replacements at launch while preserving the signed app bundle. For the reusable procedure and a fresh-profile example, see [Make a desktop UI tweak](../../workflows/create-desktop-tweak.md).

## Choose what to enable

Set `CHATGPT_TWEAK_SET` to a comma-separated list for a build or isolated launch. For example, `CHATGPT_TWEAK_SET=sidebar-rail,section-navigation` selects only those two groups. Leaving the variable unset uses the original combined setup.

| Group | What it changes | Source and evidence |
| --- | --- | --- |
| [`sidebar-rail`](#navigation-rail) | Direct Home, Scheduled, Plugins and Images. Other destinations stay in More. | [Contributor](section-button/sidebar_rail.py) · [Regression checks](section-button/test_sidebar_rail.cjs) |
| [`base-actions`](#prepared-base-actions) | Base draft, Fork and Refresh. Include `chat-row-actions` with this group. | [Project contributor](section-button/project_base_actions.py) · [Base-row contributor](section-button/base_chat_actions.py) |
| [`chat-row-actions`](#chat-row-actions) | Direct copy and Section buttons, and action order in More. | [Build 28661 recipe and results](section-button/README.md) |
| [`section-navigation`](#section-navigation) | Keyboard selection of custom sections and their chats. | [Contributor](section-button/section_navigation.py) · [Regression checks](section-button/test_section_navigation.cjs) |
| [`composer-mentions`](#composer-mention-suggestions) | Shows local chats and installed plugins in the composer’s `@` picker. | [Contributor](section-button/composer_mentions.py) · [Regression checks](section-button/test_composer_mentions.cjs) |
| [`multi-select`](#multi-select) | Cmd-click selection and a small batch menu for copy and Section. | [Contributor](section-button/multi_select.py) · [Regression checks](section-button/test_multi_select.cjs) |
| [`hide-dot-new-chat`](#your-dot-and-new-chat-shortcuts) | Hides Your dot in the sidebar and maps Cmd+. to New chat. | [Contributor](section-button/hide_your_dot.py) · [Regression checks](section-button/test_hide_your_dot.cjs) |

The [build 28661 recipe](section-button/README.md) owns its exact commands, behavior details and test record. It also preserves the separate [build 30866 experiment and history](section-button/README.md#verification-by-revision-on-build-30866); do not apply the 28661 runtime procedure to that packaged build.

## Version coverage

| Desktop version | Evidence |
| --- | --- |
| `26.1111.71025` (28661) | Signed runtime candidate and recorded local behavior. The recipe ships the build code, archive helper and starter snapshot. |
| `26.1120.50957` (30866) | Historical packaged Section experiment with its own baseline and narrower feature coverage. |
| `26.1123.101703` | Upgrade offered on 3 December 2026. Stock behavior and tweak compatibility are pending. |

Use the [read-only check](section-button/README.md#run-the-tweak-in-the-signed-renderer) against the actual bundle and the [porting notes](section-button/README.md#when-the-desktop-version-changes) if it fails.

## Almir's local launchers

Open [ChatGPT-Tweaks.command](</Applications/ChatGPT/Demos/ChatGPT-Tweaks.command>) for the isolated signed demo or [ChatGPT-Tweaked.command](/Applications/ChatGPT/ChatGPT-Tweaked.command) for the everyday profile. Keep the matching launcher running while you use the app. To load changed tweak sources, quit that app and run its launcher again. The demo uses its own persistent fixtures. [Launcher details](/Users/almirsarajcic/Areas/ChatGPT-Section-Demo/README.md) · [Everyday profile and verification](section-button/README.md#everyday-profile)

## Shared signed-runtime workflow

Follow the [reusable procedure](../../workflows/create-desktop-tweak.md) for the offline build, isolated runtime check and rollback. The local demo uses disposable chats and [CuaDriver acceptance steps](/Users/almirsarajcic/Areas/harness-ui-testing/workflows/section-button-live.md). Restore any changed chat locations and leave task drafts unsent during UI checks.

The [2 December continuous retakes](section-button/README.md#2-december-continuous-retakes) show the local Section move, two-chat batch move, section shortcuts, project and workflow forks, and Work composer mention. The entry also records the failed submenu and shortcut attempts and the separate clipboard check.

## Navigation rail

The direct left rail shows **Home**, **Scheduled**, **Plugins** and **Images**, in that order, followed by **More**; **Space** is off the direct rail. This is a layout change and does not delete Spaces.

In the combined signed 28661 isolated test, the order and absent Space item were visually confirmed in both Codex and ChatGPT modes. In ChatGPT mode, each of the four direct items opened its corresponding destination and showed the active icon. More listed Projects, Sites, Maps, GPTs and Code Review; Projects opened. An explicit accessibility-label check was unavailable. The [rail contributor](section-button/sidebar_rail.py) and [offline test](section-button/test_sidebar_rail.cjs) are part of the combined build.

## Prepared base actions

Local **Base** and **Refresh** load the exact project-base starter when base actions are enabled. The portable build uses the [bundled starter snapshot](section-button/prepared-base-starters.md) when the [maintained project-base starter](</Users/almirsarajcic/Library/Mobile Documents/com~apple~CloudDocs/Areas/ChatGPT Workflows/workflows/prepared-bases.md#prepare-the-project-base>) is unavailable. Relaunch the tweaked app to load prompt edits.

- **Prepare base** opens an unsent draft for the exact supported local project in Work or Codex. The starter asks for the root README’s `Conversation setup` section and the sources that section assigns. It asks the chat to report its actual reads and mark setup provisional when a required input is missing. The app assigns a versioned title after Send.
- A trimmed, case-insensitive title matching `Base · <name>` or `Base: <name>` may expose the native Fork action when available; generated fork titles such as `(2)` are excluded. The title is a convenience heuristic, not proof of identity, authority, provenance, or current guidance. The native fork carries existing conversation history.
- **Refresh base** is limited to a local-host chat with an exact local project assignment whose origin is not ChatGPT and whose ID matches a real local project group; it rechecks the assignment before preparing a fresh replacement draft. After Send, that newly opened chat itself is intended to become the replacement base; the same local title binding applies. Cloud naming remains unverified. It must preserve the predecessor and its unique decisions and links; it must not refresh in place or silently inherit the predecessor transcript. A link to the predecessor is reference only.

A later isolated legacy-profile test submitted the starter. The same newly opened chat read the fixture README, asked for missing facts there, and retained the exact native project-assignment store entry; the backend `threads.project_id` remained NULL. The app assigned a generic title. Native tool availability and collisions prevented an actual rename in that test, so it did not verify Base-title assignment. That was an earlier revision. The current local implementation assigns the exact new chat’s title through the native acknowledged title setter; for Refresh, the predecessor URI remains reference only.

A later signed local fixture test sent two fresh starters. The first and second exact newly created chats received `Base · <project> · v1` and `v2`, respectively, and each retained the native project assignment. The local title binding checks draft, account, user, host and exact project before acting; it reads paginated active and archived native chats and their project memberships to choose the next version, then requires native title acknowledgment. Within one renderer it serializes same-project naming; separate processes do not share that lock, so simultaneous creations across processes can still race. If an attempted title operation cannot be verified, it reports a visible failure. After a signed app restart, both v1 and v2 remained visible. Refresh on v2 opened a fresh same-project draft with v3 as the minimum and the exact predecessor link for lineage only; sending it created a distinct v3 chat. Cloud retains its existing fallback and has no verified automatic-title guarantee. A separate ordinary chat retained its native generated title in the signed disposable app. Offline tests covered the exact draft, account, and project guards. [Title-binding test](section-button/test_base_title_binding.cjs)

An earlier signed 28661 isolated candidate loaded five replacements; the unsent-draft observations below do not verify the corrected after-Send flow or title assignment. Project hover **Prepare base** opened an unsent, Sidebar-fixture-scoped draft instructing a read of the README and current authority and preserving existing bases. One-click native Fork created a distinct `(2)` chat while retaining the predecessor. Project-anchored and loose base rows showed Fork; an ordinary chat and a generated fork did not. The fork appeared under the project by working-directory grouping, which does **not** establish durable project assignment.

With the stock assignment query cache seeded for the exact local fixture, Refresh opened a fresh unsent draft scoped to Sidebar fixture. That earlier prompt asked for the README and linked sources, suggested a version, and included the exact predecessor link for lineage. The canonical starter above now owns the read scope. The loose base, ordinary chat and generated `(2)` fork offered no Refresh. The diagnostic seed was removed; it did not establish persisted assignment loading. The [29 November disposable native fork](section-button/README.md#local-base-prompt-and-fork-verification) verified durable project membership and working-root inheritance for the local Sidebar fixture. Cloud and remote cases remain open. The project Base label and Fork glyph fit in the native layout. Unsupported or unresolved projects should not offer an action that guesses an identity. Do not infer that a prepared draft is a saved or completed base.

The [signed prepared-conversation demo](section-button/README.md#project-specific-fork-menu-proposal) uses one **Base** button to open the current project base and offers README-driven workflow preparation and role-aware Refresh inside base chats. Project and workflow setup show separate title and readiness evidence. The demo uses the existing disposable profile. The recipe records the native checks and the scope of task and source evidence.

The full offline archive check and [project](section-button/test_project_base_actions.cjs) and [base-row](section-button/test_base_chat_actions.cjs) tests passed. Set `CHATGPT_TWEAK_BASE_ACTIONS=0` on the build or launcher process to omit the base-action and local title-binding contributors; restart the isolated app to load that choice. With this flag set to 0, the signed-out loader registered six replacement factories. The signed-in opt-out UI still needs a pass.

## Chat-row actions

Eligible chat rows expose **Copy deep link** and **Section** beside the existing More menu. Section uses the app’s picker; More prioritizes available Fork and Project actions. Local Work copies the native `codex://threads/` link; ChatGPT-backed rows use the private, same-account `https://chatgpt.com/c/` link. The link is not a newly created share.

The signed 28661 demo covered Local Work hover, exact link copy, menu order, a project chat, and a temporarily pinned project-linked chat. Cloud and remote chat rows still need a live pass. See the [version-specific results](section-button/README.md#run-the-tweak-in-the-signed-renderer) and [row replacement source](section-button/build.py).

## Section navigation

**Ctrl+Option+1–9** selects a custom section in visible order and opens it if collapsed. Repeat the active section’s shortcut to collapse it and clear selection. **Ctrl+1–9** opens a chat in the selected section. Without a selected section, the app uses stock chat navigation. Plain Option+number keeps the keyboard layout’s usual text entry.

Holding Control shows one right-aligned keycap per numbered chat. The normal row controls appear on hover or visible keyboard focus. See the [current 28661 verification](section-button/README.md#current-28661-verification) for the observed behavior and the [native checklist](/Users/almirsarajcic/Areas/harness-ui-testing/workflows/section-button-live.md) for remaining cases.

## Composer mention suggestions

Typing `@` in either Chat or Work lists Codex chats on this Mac and installed plugins. Enter more text to narrow the results, for example `@book`. Chat inserts a reference link to the selected local chat. Work uses the native local-chat context mention. The picker uses the app’s local host identity and installed-plugin metadata before ranking. Use the composer’s **+** menu to attach files and folders.

The [build 28661 recipe](section-button/README.md#composer-mention-verification) records the demo checks, keyboard insertion and launcher procedure.

## Multi-select

**Cmd-click** toggles rows into selection. A selected group’s context menu offers **Copy deep links** and **Section**; the latter moves selected chats or clears their sections. Copy writes one unique link per line and leaves the selection active. Escape or a plain click clears it. Use the Section menu for batch moves. Drag and drop still moves a single chat.

Signed 28661 native checks covered two Local Work fixtures, group move and clear, and a two-link copy with retained selection. Mixed ChatGPT-backed and remote selection, copying, and the relevant row variants remain pending. Follow the [native acceptance steps](/Users/almirsarajcic/Areas/harness-ui-testing/workflows/section-button-live.md) and restore fixtures after any membership test.

## Your dot and New chat shortcuts

The [independent contributor](section-button/hide_your_dot.py) hides the **Your dot** sidebar destination and maps **Cmd+.** to the existing mode-aware **New chat** callback. It leaves the app’s other Dot routes in place. The keyboard handler skips IME composition, repeated keystrokes, extra modifiers, dialogs and menus. The contributor uses the native stock badge to show a ⌘. hint beside New chat after Command is held for 0.5 seconds. In the isolated signed renderer, simulated Meta key hold showed the hint and keyup hid it; a physical Command-hold check remains pending.

The contributor is enabled by default. To disable just this behavior, set `CHATGPT_TWEAK_HIDE_DOT=0` on the fixture build, signed verifier, or launcher process, then restart the isolated runtime so it reloads the selection. For example, prefix the verifier command with `CHATGPT_TWEAK_HIDE_DOT=0`; omit it or set it to `1` to enable the behavior. Other sidebar contributors currently load together; removing or reverting one requires a version-specific code change and verification.

The signed demo confirmed the sidebar row was hidden and Cmd+. opened native New chat from the composer and after opening a chat via the sidebar. The composer test preserved its unsent draft. A separate focus-state check, live input guards and the signed-in opt-out UI remain pending. Use [test_hide_your_dot.cjs](section-button/test_hide_your_dot.cjs) with the shared workflow above.
