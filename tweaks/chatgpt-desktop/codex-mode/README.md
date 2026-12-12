# Codex mode on build 38863

The signed-runtime launcher opens the home screen in Codex mode, hides the mode switcher and the Dot and Space entries, and maps Cmd+. to a new chat. New local drafts default to GPT-6 Luna with Low reasoning (shown as Light in the app), while explicit selections and existing conversations retain their settings. The app bundle remains signed and unchanged.

## Launch and rollback on this Mac

Quit ChatGPT, then open `/Applications/ChatGPT/ChatGPT-Tweaked.command`. Keep its Terminal window open while the app runs. The launcher refuses to start while the everyday profile is in use. The running app is not changed when the launcher is updated.

To undo the launcher update, quit ChatGPT and restore `/Applications/ChatGPT/ChatGPT-Tweaked.command.backup-20261212` over the launcher. Opening the app bundle directly starts its stock UI. The previous launcher and its configuration remain intact in the backup.

## Check and reproduce

Run `node runtime.mjs --check` from this directory against `/Applications/ChatGPT/ChatGPT-Tweaked.app`. This verifies OpenAI's signature, build, archive header and modified chunks, checks factory anchors and parses the replacements. To test in isolation, use a separate app copy, profile and store, then run `node runtime.mjs --isolated /path/to/test-root`. The test root contains `ChatGPT-Tweaks.app`, `profile`, and `store`.

On signed build 38863, a separate authenticated test profile reopened an existing local conversation after restart. Cmd+. opened a new draft with Luna and Light. A disposable local turn returned its requested reply; the stored turn context recorded `gpt-6-luna` and `low`, and the same conversation and reply reopened after restart. Dot and Space were absent. The stock archive SHA-256 was `7d65c5d3d189393254df673d14af62e6b25a3220845e8f8ca89108408ccaacd1`.

The experimental directory contains unfinished row, section and rail ports and is not loaded by the launcher. Section menus, drag, multi-select, Images, section shortcuts, prepared workflow controls and composer mentions have not been verified or ported for this launcher. The everyday profile was not used for testing.
