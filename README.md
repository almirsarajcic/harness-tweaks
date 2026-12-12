# harness-tweaks

Recipes for repairing and customizing the AI apps I use. The [ChatGPT desktop behavior guide](tweaks/chatgpt-desktop/behaviors.md) says what each tweak should do; the build notes show which versions implement it and how I checked them.

![ChatGPT desktop sidebar and local chat controls on build 38863](tweaks/chatgpt-desktop/assets/sidebar-38863.png)

Build 38863 running in Codex mode. The chat titles are sample data. The capture shows the local row controls with the title clear of them.

![Section picker and batch chat actions side by side](tweaks/chatgpt-desktop/assets/sidebar-actions-38863.png)

The Section picker and multi-select actions. Chat and section names are sample data.

- **Repairs** address a specific failure, such as a conversation an older app can’t read.
- **Tweaks** change how the app works for you, such as putting a menu action on the chat row.

## Tweaks

The current port is for Codex mode and local chats. The older build recipes remain useful for their version-specific implementation history. [Behavior guide](tweaks/chatgpt-desktop/behaviors.md) · [Build 38863 implementation and checks](tweaks/chatgpt-desktop/codex-mode/README.md) · [Make a desktop UI tweak](workflows/create-desktop-tweak.md)

## Testing

The offline tests check the changes against a copy of the app archive. For the UI checks, I give the agent a separate profile with disposable chats. With standalone CuaDriver, it can move the pointer, open a menu, and check that the chat landed in the right section. When Codex couldn’t drive the demo window, I used Claude Code with standalone CuaDriver to run those checks. [Desktop UI testing steps](workflows/create-desktop-tweak.md#test-the-desktop-ui) · [How I tweaked the ChatGPT desktop app](https://kogen.dev/notes/2026-12-03/tweaking-the-chatgpt-desktop-app/)

## Repairs

- [Repair Local Work routing and Section actions](repairs/chatgpt-desktop/local-work-and-sections.md)
- [Recover conversations after a desktop rollback](repairs/chatgpt-desktop/conversation-compatibility.md)

## Folders

- `tweaks/` — app customizations, version records, and launchers.
- `repairs/` — app-specific recovery and compatibility procedures.
- `workflows/` — maintained steps for creating, porting, and verifying tweaks.
- `templates/` — reusable recipe starting point.

[Recipe template](templates/RECIPE.md) · [Verification](workflows/verify-recipe.md) · [Porting to a new build](workflows/port-desktop-tweak.md)

Licensed under [Apache 2.0](LICENSE).
