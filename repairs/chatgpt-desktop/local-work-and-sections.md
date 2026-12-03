# Restore Local Work routing and Section actions

**App:** ChatGPT desktop for macOS. **Patched:** `26.1120.50957` (30866). **Signed comparison:** `26.1111.71025` (28661).

In both Work composers, the first send in an unpaired native Local Work project should create a local chat and leave the project unpaired. An explicit Cloud choice should use the Cloud path. Preserve the routing behavior of already paired projects. Eligible local and ChatGPT-backed sidebar rows should offer Section in both the right-click and ellipsis menus.

## Start with the installed build

Use a disposable macOS profile and project. Record the tested app path, bundle build, archive hash, and signing result. Bundle copies with the same identifier can use the same live data.

Set `baseline` and `candidate` to the bundles you want to compare. From this repository's root, run the Python 3 comparison on two 30866 bundles.

```sh
baseline="/path/to/signed/ChatGPT.app"
candidate="/path/to/test/ChatGPT-Tweaks.app"
/usr/libexec/PlistBuddy -c 'Print CFBundleVersion' "$baseline/Contents/Info.plist"
codesign -dv --verbose=2 "$baseline"
python3 repairs/chatgpt-desktop/compare-routing-archives.py "$baseline" "$candidate"
```

The [comparison script](compare-routing-archives.py) checks the hashes of five known packed assets against their archive records and checks the archive header against the bundle's Info.plist. It prints the changed assets without extracting or writing data. The retained 30866 stock and test copies differ in all five. This identifies the files to trace. Use the UI checks below to establish behavior. The script stops on other builds, missing assets, or integrity mismatches.

## Reproduce and trace

1. In a fresh local project, send a short message from its usual entry point. Record the visible run location, whether the very first attempt completed, and whether the project gained backing. Repeat through the merged Work composer and examine an explicitly selected Cloud run and an existing paired project separately.
2. Check both Section menus on a local chat and a ChatGPT-backed chat. Compare the eligible rows against the signed reference. Use a disposable example for any move.
3. On 30866, start with the ordinary composer chunk `109688.23593eed4b.js`, merged Work composer `977823.8755446051.js`, and project-provisioning path `631141.3916bf9abe.js`. Trace the resolved project through run-location selection and actual submission. The `singleRunLocation` gate can force Cloud when allowed. The original failing click's gate state was never captured.
4. Trace the Section menu factories in `163341.a0e14d03d9.js` and `959357.3003cfbf12.js`. Both menu triggers share a callback. The first historical patch missed a duplicate factory and the action still disappeared in both entry points.

## Rebuild for a different version

- Reproduce each behavior in the stock build first. If the first send and both Section menus already work, retain the stock behavior and record the result.
- Find the new equivalent of each producer and consumer by following the run location, project backing, and Section action through the current code. Hashed chunk names and minified variables are version-specific. Require a unique contextual match for every edit. Ambiguous matches or changed call contracts need a new trace.
- On a separately staged candidate, route unpaired native projects through the existing Local submission path by default. Carry explicit Cloud intent to submission and guard cloud provisioning against implicit or stale intent. Wire the existing Section action into both eligible menu builders.
- Verify archive and bundle integrity before launch. If the candidate crashes with `OwlPackagedAsar`, stop and compare the current build's integrity checks. A previous candidate passed the plist check while the framework's embedded digest still disagreed. If native App Tools report an identity rejection, use the signed build to test native messaging and record its outcome independently.

The original scratch patch and tests are absent from the retained repair. The comparator above is executable and the [historical verification record](/Users/almirsarajcic/Documents/Codex/2026-11-26/new-chat-3/work/verification.md) records the original test paths and results. Reconstructing an exact 30866 patch would require recovering those inputs or redoing the trace.

## Verify and recover

- Send from both Work composers. Check the first attempt, the actual local chat, and absence of new backing. Send a second chat in the fresh project. Check explicit Cloud and previously paired behavior independently.
- Move a disposable local chat and a ChatGPT-backed chat to a Section. Verify both menu entry points expose the correct actions. Restart the same candidate and check both placements and chat reopening.
- If native App Tools are in scope, resolve two disposable local chats and send one unique message in each direction. Verify exactly one persisted delivery in each receiver across a restart. Record whether the app passed peer signing checks.

The historical patched copy completed local turns in an unpaired project, and local Section placement survived restart. The clean first-attempt matrix and the controlled ChatGPT-backed move across a restart remain unverified. Native App Tools failed the candidate's peer signing check. If the candidate fails, quit it and resume from the original signed bundle. Preserve the test profile and diagnostics for comparison.

Read the [original note](https://kogen.dev/notes/2026-11-26/fine-i-ll-fix-chatgpt-myself/).
