# Make a desktop UI tweak

Start with one interaction you can describe and check on the stock app. For example, an inline Section action should open the existing picker, check the current section, and move or clear membership on the same chat. Use a disposable profile and record the app build, stock archive hash, and the starting state that you intend to restore.

## Try one example

Use the commands for your build. The example below targets signed ChatGPT desktop build **28661 (`26.1111.71025`)**. Build **33981 (`26.1201.41126`)** has its own preview recipe. [33981 commands and test coverage](../tweaks/chatgpt-desktop/section-button/preview-33981.md)

For the 28661 example, you need a matching stock app bundle, Python 3.11 or newer, Node.js 24, and macOS signing tools. Run these commands from the [implementation directory](../tweaks/chatgpt-desktop/section-button/) with your bundle path. The archive helper is bundled.

```sh
stock_app="/path/to/the/matching/ChatGPT.app"
fixture_dir=$(mktemp -d)
shasum -a 256 "$stock_app/Contents/Resources/app.asar"
CHATGPT_TWEAK_SET=chat-row-actions python3 -B build.py \
  "$stock_app/Contents/Resources/app.asar" "$fixture_dir/section.asar"
node test.cjs "$fixture_dir/section.asar"
CHATGPT_TWEAK_SET=chat-row-actions node verify_runtime_28661.mjs "$stock_app"
```

The offline build writes a temporary archive and checks changed JavaScript. The signed runtime verifier prepares a fresh profile, checks the signature and the loaded replacements, then exits. Add `--keep-open` to exercise the interaction in the isolated window. Record the changed UI and any saved state, restore your fixture, and quit that window. Keep the stock app available for comparison and rollback.

`CHATGPT_TWEAK_SET` accepts a comma-separated list of the [available tweak groups](../tweaks/chatgpt-desktop/README.md#choose-what-to-enable). An explicit list selects only those groups. The two legacy opt-out flags apply to the original setup when the list is omitted. To check the exact matches and JavaScript syntax of every supported group combination, run `python3 -B test_tweak_sets.py "$stock_app/Contents/Resources/app.asar"`.

## Test the desktop UI

1. Run the offline checks, then launch with `--keep-open`. Use a disposable chat with a known section and confirm your driver is targeting the isolated window.
2. Use the real foreground pointer when you need to test hover. For clicks, use the exact test window and check what changed before repeating an action. In the Section example, check that the current section is marked, move the chat, then confirm it appears in the destination. Clear or restore its section and check that the same chat reopens. For Copy, read the clipboard back and compare the exact link.
3. To automate this on macOS, use standalone CuaDriver. Check `cua-driver status` and `cua-driver permissions status` before testing. If Codex can’t operate your demo window, Claude Code with standalone CuaDriver is a tested option. If the window is unavailable, record the native check as pending. [CuaDriver setup and agent connections](https://cua.ai/docs/cua-driver/quickstart)

## Write your own change

1. Describe the visible behavior and what it must preserve. Trace the native action from the UI to its callback and saved state. Use the smallest change that can reuse that path.
2. For this implementation, write a contributor that returns the changed chunk paths and exact before-and-after rules. Register its name and contributor in [the build script](../tweaks/chatgpt-desktop/section-button/build.py). Declare any required companion group. One recipe can also contain multiple rules that must land together.
3. Build using only your group and any dependencies. Verify the actual changed chunks and known failure cases. Open the matching signed stock bundle in the isolated verifier and test the interaction, including hold/release or restart where relevant. Record the build, source revision, selected groups, and results. [Verification workflow](verify-recipe.md)
4. To undo a runtime tweak, close its isolated launcher and reopen the stock app. Restore any fixture state changed by the native action. To resume a failed build, keep the stock fingerprint and first error. Inspect the matcher or baseline before retrying. On a new desktop release, retest stock behavior first. [Porting workflow](port-desktop-tweak.md)

The recipe is ready for a build after the fixture passes and the expected interaction works in the isolated native app. Mark missing native checks as pending. [Recipe template](../templates/RECIPE.md)
