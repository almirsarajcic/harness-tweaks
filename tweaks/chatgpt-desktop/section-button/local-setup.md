<a name="almirs-chatgpt-desktop-launchers"></a>

# My ChatGPT desktop launchers

## Demo profile

Open [ChatGPT-Tweaks.command](</Applications/ChatGPT/Demos/ChatGPT-Tweaks.command>) for the signed demo. Keep Terminal open while the app runs. To pick up changed tweak code, quit the demo and reopen it with the launcher. [Demo launcher details](/Users/almirsarajcic/Areas/ChatGPT-Section-Demo/README.md#demo-profiles)

## Everyday profile

On this Mac, [ChatGPT-Tweaked.command](/Applications/ChatGPT/ChatGPT-Tweaked.command) checks the installed build. On [36969](preview-36969.md) and [33981](preview-33981.md) it loads the local chat-row and New chat tweaks with the app’s bundled backend. It checks the bundle before switching from a running stock window and waits for the desktop profile to be released. If the tweak startup fails after the switch, it reopens the updated app in stock mode.

For 28661, the [older everyday launchers](/Users/almirsarajcic/Areas/ChatGPT-Section-Demo/README.md#everyday-use) use the retained signed 30866 backend. The first 28661 everyday launch [takes a rollback snapshot](prepare_everyday_snapshot.py) after checking that the store is idle.

Use one launcher at a time with the everyday profile. If Terminal reports a window discovery timeout after the app has opened, leave the launcher running while it retries.

To return to stock UI on 36969 or 33981, quit the tweaked window and open the same app bundle directly. Before using any older build or restoring a snapshot, check the [conversation compatibility procedure](../../../repairs/chatgpt-desktop/conversation-compatibility.md).
