# Signed ChatGPT desktop build 36969

Build **36969 (`26.1204.51411`)** supports inline Copy, Section, and More on local chat rows and Fork on eligible local bases. The port also carries forward the Your dot visibility change and the ⌘. shortcut. Fork uses ChatGPT’s **Continue in a new chat** action. Workflow-specific fork prompts and Refresh still need to be ported.

From this directory, use Python 3.11+, Node.js 24, macOS signing tools, and the matching stock app.

```sh
stock_app="/path/to/signed/ChatGPT.app"
fixture_dir=$(mktemp -d)
python3 -B build_36969.py "$stock_app/Contents/Resources/webview.asar" "$fixture_dir/webview.asar"
node test_33981.cjs "$fixture_dir/webview.asar" 36969
node verify_runtime_28661.mjs "$stock_app" --build-36969 --keep-open
```

The runtime checks the OpenAI signature and both archive headers. Use a disposable local chat to test Section and Copy, then an eligible base to test Fork. For a copied test profile, point the copied catalog’s rollout paths at the copied files so the native fork can read them. [Desktop UI testing](../../../workflows/create-desktop-tweak.md#test-the-desktop-ui)

On 10 December 2026, the offline fixture verified 14,766 entries and the signed window registered both replacements. CuaDriver verified the exact copied chat link, moved a fixture from In progress to Focus and back, opened New chat with ⌘., and forked a base. The fork displayed **Continued from chat** and the saved child pointed to the selected base. The held-Command hint and Your dot still need separate stock comparisons.

The installed `ChatGPT-Tweaked.command` selects this build automatically. Its `--check` verifies the signature and both replacements without changing the running window. Opening the app bundle directly gives the stock interface. [Everyday profile](local-setup.md#everyday-profile)
