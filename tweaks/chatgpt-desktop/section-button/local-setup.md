<a name="almirs-chatgpt-desktop-launchers"></a>

# My ChatGPT desktop launchers

## Demo profile

Open [ChatGPT-Tweaks.command](</Applications/ChatGPT/Demos/ChatGPT-Tweaks.command>) for the signed demo. Keep Terminal open while the app runs. To pick up changed tweak code, quit the demo and reopen it with the launcher. [Demo launcher details](/Users/almirsarajcic/Areas/ChatGPT-Section-Demo/README.md#demo-profiles)

## Everyday profile

The [everyday launchers](/Users/almirsarajcic/Areas/ChatGPT-Section-Demo/README.md#everyday-use) use signed desktop 28661 and the retained signed 30866 backend. Choose Stock for the original UI or Tweaked for the sidebar changes.

The app updater can replace the bundle at the Tweaked path. If its build changes, open that updated app directly for its stock UI. The old launcher checks the archive before launch. [33981 preview](preview-33981.md)

Quit the current desktop before switching. The first everyday launch [takes a rollback snapshot](prepare_everyday_snapshot.py) after checking that the store is idle. Use one launcher at a time with the everyday profile. If Terminal reports a window discovery timeout after the app has opened, leave the launcher running while it retries.

To roll back the UI, quit Tweaked and reopen Stock. Before restoring any data from the snapshot, preserve newer turns and check the [conversation compatibility procedure](../../../repairs/chatgpt-desktop/conversation-compatibility.md).
