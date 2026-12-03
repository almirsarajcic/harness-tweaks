# Reopen local conversations after a desktop rollback

**App:** ChatGPT desktop for macOS. **Source:** `26.1120.50957` (30866), Codex `0.171.0-alpha.13.2`. **Destination:** `26.1111.71025` (28661), Codex `0.169.0-alpha.11.1`.

A compatibility repair must preserve moderation and visibility behavior, keep event records and indexed messages in agreement, and retain every unrelated byte and conversation. Confirm these properties with an isolated copy before relying on an older build.

## Confirm the schema mismatch

On the older build, reproduce opening the affected local chat and paging back to the failing message. In the verified case, the old App Server logged `failed to deserialize stored thread item … missing field action`.

Set `older` and `newer` to the exact bundled CLI binaries. They are normally under `Contents/Resources/codex-cli/bin/codex` in each app bundle. Run both CLIs against disposable schema output directories.

```sh
older="/path/to/older/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"
newer="/path/to/newer/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"
scratch=$(mktemp -d)
"$older" --version
"$newer" --version
"$older" app-server generate-json-schema --out "$scratch/old"
"$newer" app-server generate-json-schema --out "$scratch/new"
diff -u <(jq '.definitions.AgentMessageDisplay' "$scratch/old/v2/ThreadForkResponse.json") \
        <(jq '.definitions.AgentMessageDisplay' "$scratch/new/v2/ThreadForkResponse.json")
```

The old schema requires string `action` in `AgentMessageDisplay` and allows boolean `checkTrustedContacts`. The newer schema accepts tagged `show`, `hide`, and `block` shapes. Match the failing saved item against the generated schemas before reusing any mapping. For a different pair of versions, repeat this comparison and establish an equivalent old-format value on a disposable fixture.

## Diagnose one copied conversation

1. Stop all app processes that write to the relevant store. Make a consistent snapshot of `state_5.sqlite`, `thread_history_1.sqlite`, and active/archived rollouts. Use SQLite's backup API or an equivalent verified procedure that captures committed WAL records. Record source, destination, time, and capture method in `backup-info.json` inside that snapshot. Keep an untouched snapshot. [SQLite backup guidance](https://sqlite.org/backup.html)
2. Select a single chat ID and ensure its catalog entry resolves to a copied file under the snapshot's `sessions/` or `archived_sessions/`. The [snapshot diagnostic](check-conversation-snapshot.py) queries standalone database copies and reads only that chat's rollout. Its output contains counts without chat text.
3. From this repository's root, use Python 3.9+ to run the diagnostic.

```sh
python3 repairs/chatgpt-desktop/check-conversation-snapshot.py /path/to/snapshot thread-id
```

Both SQLite quick checks must pass. Review event and index display counts, cross-store agreement, and the checked JSONL byte boundaries. `needs-conversion` counts detected repair candidates. `unsupported` and `conflicting_displays` stop this procedure. A display present in only one store needs explanation before any rewrite. The command stops on missing catalog entries, sidecars, malformed records, and invalid offsets. It does not establish that every chat in the snapshot is compatible.

## Stage and verify the tested mapping

For the version-1 `show` shape with `trustedContacts: "check"`, preserve the source fields and add `"action": "show"` and `"checkTrustedContacts": true`. Apply the identical mapping to each corresponding indexed item and recompute projection offsets from the revised byte stream. Keep unknown shapes, conflicting metadata, and `skip` outside the tested repair.

The [historical converter](/Users/almirsarajcic/Documents/Codex/2026-11-26/new-chat-3/work/convert-conversations-for-old-desktop.py) staged a full copied backup. If reproducing it, use a scratch profile whose full snapshot contains only the disposable chat and the supported `check` shape. The script can scan the full index and includes a `skip` mapping that lacks desktop verification. Its first argument is the snapshot and `--output` requires a new directory. It retains the original absolute catalog paths in the output.

1. Before launching the older app or server, remap the isolated catalog to files inside its staged profile and verify the catalog has no references to live files. The retained converter does not perform this step. If the isolated paths or backend version cannot be verified, stop before launch.
2. Rerun the diagnostic against the converted snapshot. The expected converted display counts must match the candidates, indexes and byte boundaries must agree, and unrelated records must compare unchanged.
3. Open the staged chat in the older app, page through the formerly failing message, send a disposable turn, then restart and verify that the new turn persisted. Require both schema acceptance and equivalent display behavior.
4. If any stage fails, discard or retain the incomplete stage for diagnosis and start from the untouched snapshot. Keep later work when recovering after a live edit. Reconcile the affected records and index rows before restoring anything.

An isolated `check` fixture passed an old-server rebuild, and the old server returned a previously failing saved item. The historical live repair touched 394 rollout files and 1,777 indexed items. Its backup was assembled while the app ran and is weaker evidence than a new consistent snapshot. The live-apply script was specific to that incident and leaves a crash window between replacing a rollout and committing its index. This recipe provides the copied-snapshot diagnostic and the original staging reference. A general live migration and the `skip` mapping remain unverified. [Historical conversion record](/Users/almirsarajcic/Documents/Codex/2026-11-26/new-chat-3/work/old-desktop-conversion.md)
