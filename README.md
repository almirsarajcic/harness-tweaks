# harness-tweaks

Recipes for repairing and customizing the AI apps you already use.

- **Repairs** address a specific failure on tested versions. The first two cover ChatGPT desktop.
- **Tweaks** make small, reversible changes to an app’s interface or shortcuts.

## Make your own tweaks

Start with the [desktop UI tweak recipe](workflows/create-desktop-tweak.md). It shows how to choose a single change, reuse the app's existing behavior, and test it on a matching build.

## Examples and repairs

- [Almir's ChatGPT desktop setup](tweaks/chatgpt-desktop/README.md) shows the sidebar choices used in the Note. Each supported group can be selected separately.
- [Restore Local Work routing and Section actions](repairs/chatgpt-desktop/local-work-and-sections.md)
- [Reopen local conversations after a desktop rollback](repairs/chatgpt-desktop/conversation-compatibility.md)

Use the [recipe template](templates/RECIPE.md) to document a change, the [verification workflow](workflows/verify-recipe.md) to check a candidate, and the [desktop porting workflow](workflows/port-desktop-tweak.md) when the app version changes.

Licensed under [Apache 2.0](LICENSE).
