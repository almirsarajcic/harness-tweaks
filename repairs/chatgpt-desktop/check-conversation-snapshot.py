#!/usr/bin/env python3
"""Inventory one copied chat for the old desktop moderation-display repair."""

import argparse
from collections import Counter
from contextlib import closing
import json
from pathlib import Path
import sqlite3


NEW_CHECK_DISPLAY = {"mode": "show", "version": 1, "trustedContacts": "check"}
OLD_CHECK_FIELDS = {"action": "show", "checkTrustedContacts": True}


def open_snapshot_db(root, name):
    path = root / name
    if not path.is_file() or path.is_symlink():
        raise ValueError(f"Snapshot needs its own {name}")
    if any(Path(f"{path}{suffix}").exists() for suffix in ("-wal", "-shm", "-journal")):
        raise ValueError(f"Finish the SQLite backup before inspecting {name}")
    return sqlite3.connect(f"{path.as_uri()}?mode=ro&immutable=1", uri=True)


def snapshot_rollout(root, stored_path):
    parts = Path(stored_path).parts
    for position in range(len(parts) - 2, -1, -1):
        if parts[position] in ("sessions", "archived_sessions"):
            folder = root / parts[position]
            candidate = root.joinpath(*parts[position:])
            resolved = candidate.resolve()
            if (not folder.is_symlink() and resolved == candidate and
                    resolved.is_relative_to(folder) and resolved.suffix == ".jsonl" and
                    resolved.is_file()):
                return resolved
            break
    raise ValueError("Catalog rollout does not resolve to a JSONL file within the snapshot")


def classify(display):
    if isinstance(display, dict):
        if "mode" not in display and isinstance(display.get("action"), str):
            flag = display.get("checkTrustedContacts")
            if flag is None or isinstance(flag, bool):
                return "old-format"
        base = {key: value for key, value in display.items() if key not in OLD_CHECK_FIELDS}
        if base == NEW_CHECK_DISPLAY and type(base["version"]) is int:
            action = display.get("action", "show")
            check_contacts = display.get("checkTrustedContacts", True)
            if action != "show" or check_contacts is not True:
                return "unsupported"
            if OLD_CHECK_FIELDS.keys() <= display.keys():
                return "converted"
            return "needs-conversion"
    return "unsupported"


def inspect_item(item, item_id, displays, label):
    if not isinstance(item, dict):
        raise ValueError(f"Unexpected message record at {label}")
    moderation = item.get("moderation")
    if moderation is None:
        return
    if not isinstance(moderation, dict):
        raise ValueError(f"Unexpected moderation record at {label}")
    display = moderation.get("display")
    if display is None:
        return
    if not isinstance(item_id, str) or item_id in displays:
        raise ValueError(f"Missing or duplicate display item ID at {label}")
    displays[item_id] = display


def scan(root, thread_id):
    with closing(open_snapshot_db(root, "state_5.sqlite")) as catalog:
        if catalog.execute("PRAGMA quick_check").fetchall() != [("ok",)]:
            raise ValueError("Snapshot catalog failed SQLite quick_check")
        record = catalog.execute("SELECT rollout_path FROM threads WHERE id = ?", (thread_id,)).fetchone()
        if not record or not record[0]:
            raise ValueError("Thread has no catalogued rollout in the snapshot")
    rollout = snapshot_rollout(root, record[0])

    events = {}
    indexed = {}
    with closing(open_snapshot_db(root, "thread_history_1.sqlite")) as history, rollout.open("rb") as reader:
        if history.execute("PRAGMA quick_check").fetchall() != [("ok",)]:
            raise ValueError("Snapshot history index failed SQLite quick_check")
        for line_number, raw in enumerate(reader, 1):
            try:
                event = json.loads(raw)
            except (ValueError, UnicodeDecodeError) as error:
                raise ValueError(f"Malformed JSON in rollout line {line_number}") from error
            if not isinstance(event, dict):
                raise ValueError(f"Unexpected JSON in rollout line {line_number}")
            if event.get("type") != "event_msg":
                continue
            payload = event.get("payload")
            if not isinstance(payload, dict) or payload.get("type") != "item_completed":
                continue
            item = payload.get("item")
            if isinstance(item, dict) and item.get("type") == "AgentMessage":
                inspect_item(item, item.get("id"), events, f"rollout line {line_number}")

        rows = history.execute(
            "SELECT item_id, item_json FROM thread_items WHERE thread_id = ? AND item_type = 'agentMessage'",
            (thread_id,),
        )
        for number, (item_id, raw) in enumerate(rows, 1):
            try:
                item = json.loads(raw)
            except (ValueError, TypeError) as error:
                raise ValueError(f"Malformed JSON in indexed message {number}") from error
            inspect_item(item, item_id, indexed, f"indexed message {number}")

        size = reader.tell()
        turns = history.execute(
            "SELECT rollout_byte_offset, rollout_end_byte_offset FROM thread_turns WHERE thread_id = ?",
            (thread_id,),
        )
        offsets = {offset for start, end in turns for offset in (start, end)}
        projection = history.execute(
            "SELECT next_rollout_byte_offset FROM thread_history_projection_state WHERE thread_id = ?",
            (thread_id,),
        )
        offsets.update(offset for (offset,) in projection)
        offsets.discard(None)
        for offset in offsets:
            if not isinstance(offset, int) or not 0 <= offset <= size:
                raise ValueError("An indexed byte offset falls outside the copied rollout")
            if offset not in (0, size):
                reader.seek(offset - 1)
                if reader.read(1) != b"\n":
                    raise ValueError("An indexed byte offset does not fall on a JSONL record boundary")

    conflicts = sum(events[item_id] != indexed[item_id] for item_id in events.keys() & indexed.keys())
    event_counts = Counter(classify(display) for display in events.values())
    index_counts = Counter(classify(display) for display in indexed.values())
    report = {
        "event_displays": event_counts,
        "indexed_displays": index_counts,
        "event_only_displays": len(events.keys() - indexed.keys()),
        "index_only_displays": len(indexed.keys() - events.keys()),
        "conflicting_displays": conflicts,
        "checked_offsets": len(offsets),
    }
    return report, bool(conflicts or event_counts["unsupported"] or index_counts["unsupported"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("thread_id")
    args = parser.parse_args()
    root = args.snapshot.resolve()
    live = Path.home().joinpath(".codex").resolve()
    if root == live or root.is_relative_to(live) or live.is_relative_to(root):
        parser.exit(2, "Provide a separate snapshot directory outside the live profile.\n")
    if not (root / "backup-info.json").is_file():
        parser.exit(2, "Snapshot needs backup-info.json identifying how it was captured.\n")
    try:
        report, issues = scan(root, args.thread_id)
    except (OSError, ValueError, sqlite3.Error) as error:
        parser.exit(2, f"Cannot inspect the snapshot: {error}\n")
    print(json.dumps(report, indent=2))
    return 2 if issues else 0


if __name__ == "__main__":
    raise SystemExit(main())
