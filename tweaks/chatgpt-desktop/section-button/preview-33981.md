# Signed ChatGPT desktop build 33981 preview

Build **33981 (`26.1201.41126`)** packages the renderer separately in `webview.asar`. The preview requires the original OpenAI signature and checks both its main and renderer archive headers. It uses the bundled backend in a disposable profile.

From this directory, use Python 3.11+, Node.js 24, macOS signing tools, and the matching stock app. Build the offline fixture first, then run the signed preview.

```sh
stock_app="/path/to/signed/ChatGPT.app"
fixture_dir=$(mktemp -d)
python3 -B build_33981.py "$stock_app/Contents/Resources/webview.asar" "$fixture_dir/webview.asar"
node test_33981.cjs "$fixture_dir/webview.asar"
node verify_runtime_28661.mjs "$stock_app" --preview-33981
```

Use `--keep-open` for the [native UI checks](../../../workflows/create-desktop-tweak.md#test-the-desktop-ui). Use `CHATGPT_TWEAK_SET=chat-row-actions` or `CHATGPT_TWEAK_SET=hide-dot-new-chat` to isolate either group. Close the preview window to end the trial.

On 5 December 2026, the offline fixture verified 14,503 entries. The signed preview registered both replacements in a copy of the test profile. CuaDriver opened the Section picker with Focus checked, moved a local fixture to In progress, and restored it. Cmd+. opened New chat from a disposable conversation. The stock sidebar offered its own Remove from section action and New chat in Focus. The preview displayed Copy deep link on local rows. Exact native clipboard read-back and the held-Command hint still need checks.

Cloud rows, batch selection changes, section shortcuts, the navigation rail, the mention picker, and prepared bases still require their own ports. Use the [28661 everyday procedure](local-setup.md#everyday-profile) with its matching app.
