# harness-tweaks

Recipes for repairing and customizing the AI apps you already use. I keep the code, tested app versions, and checks together so you can reproduce a change or adapt it to your own setup.

- **Repairs** address a specific failure, such as a conversation an older app can’t read.
- **Tweaks** change how the app works for you, such as putting a menu action on the chat row.

## Tweaks

I started by putting the Section button on the ChatGPT sidebar. My setup also adds shortcuts, multi-select, and controls for project bases. You can try one tweak on its own or use the same recipe to make a different change. The full setup targets signed build 28661. Builds 33981 and 36969 support local chat-row actions and the New chat shortcut. Build 36969 also supports local multi-select. Build 38863 has a [Codex mode launcher](tweaks/chatgpt-desktop/codex-mode/README.md) with a Luna Low default. [Make a desktop UI tweak](workflows/create-desktop-tweak.md) · [My ChatGPT desktop setup](tweaks/chatgpt-desktop/README.md) · [36969 checks](tweaks/chatgpt-desktop/section-button/preview-36969.md)

## Testing

The offline tests check the changes against a copy of the app archive. For the UI checks, I give the agent a separate profile with disposable chats. With standalone CuaDriver, it can move the pointer, open a menu, and check that the chat landed in the right section. When Codex couldn’t drive the demo window, I used Claude Code with standalone CuaDriver to run those checks. [Desktop UI testing steps](workflows/create-desktop-tweak.md#test-the-desktop-ui) · [How I tweaked the ChatGPT desktop app](https://kogen.dev/notes/2026-12-03/tweaking-the-chatgpt-desktop-app/)

## Repairs

- [Repair Local Work routing and Section actions](repairs/chatgpt-desktop/local-work-and-sections.md)
- [Recover conversations after a desktop rollback](repairs/chatgpt-desktop/conversation-compatibility.md)

[Recipe template](templates/RECIPE.md) · [Verification](workflows/verify-recipe.md) · [Porting to a new build](workflows/port-desktop-tweak.md)

Licensed under [Apache 2.0](LICENSE).
