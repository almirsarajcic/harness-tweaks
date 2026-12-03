#!/usr/bin/env python3
"""Repack an Electron ASAR using exact, verified, per-entry replacements."""
import argparse
import hashlib
import json
import os
import shutil
import struct
from pathlib import Path

UINT32 = struct.Struct("<I")
HEADER = struct.Struct("<4I")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def walk_entries(node, prefix=""):
    for name, item in node["files"].items():
        name = prefix + name
        if "files" in item:
            yield from walk_entries(item, name + "/")
        elif "offset" in item:
            yield name, item


def read_index(source):
    tag_size, header_size, header_payload_size, json_size = HEADER.unpack(
        source.read(HEADER.size)
    )
    if tag_size != 4 or header_payload_size + 4 != header_size:
        raise ValueError("Unexpected ASAR header structure")
    raw_json = source.read(json_size)
    return json.loads(raw_json), 8 + header_size, digest(raw_json)


def apply_replacements(source, data_start, items, replacements):
    modified = {}
    for path, changes in replacements.items():
        entry = items[path]
        source.seek(data_start + int(entry["offset"]))
        original = source.read(entry["size"])
        integrity = entry["integrity"]
        if digest(original) != integrity["hash"]:
            raise ValueError(f"Original entry digest mismatch for {path}")
        data = original
        for change in changes:
            before = change["before"].encode("utf-8")
            after = change["after"].encode("utf-8")
            expected = change.get("count", 1)
            found = data.count(before)
            if found != expected:
                raise ValueError(f"{path}: wanted {expected} matches and found {found}: {before!r}")
            data = data.replace(before, after)
        if original == data:
            raise ValueError(f"No effective change for {path}")
        block_size = integrity["blockSize"]
        modified[path] = data
        integrity["hash"] = digest(data)
        integrity["blocks"] = [
            digest(data[pos : pos + block_size]) for pos in range(0, len(data), block_size)
        ]
    return modified


def copy_range(source, target, start, length):
    source.seek(start)
    while length:
        data = source.read(min(length, 8 * 1024 * 1024))
        if not data:
            raise ValueError("ASAR payload ended early")
        target.write(data)
        length -= len(data)


def create(source_path, target_path, manifest):
    if source_path.resolve() == target_path.resolve():
        raise ValueError("Use a separate output ASAR")
    if target_path.exists():
        raise ValueError(f"Output already exists: {target_path}")
    with source_path.open("rb") as source:
        index, data_start, original_hash = read_index(source)
        if original_hash != manifest["sourceHeaderHash"]:
            raise ValueError(f"Unexpected source ASAR header digest: {original_hash}")
        items = dict(walk_entries(index))
        modified = apply_replacements(source, data_start, items, manifest["entries"])
        original_size = os.fstat(source.fileno()).st_size
        copies = []
        offset_change = 0
        last_edited_end = 0
        ordered = sorted(items.items(), key=lambda pair: int(pair[1]["offset"]))
        for name, item in ordered:
            start = int(item["offset"])
            size = item["size"]
            item["offset"] = str(start + offset_change)
            if name not in modified:
                continue
            if start < last_edited_end:
                raise ValueError(f"Overlapping edited ASAR entries at {name}")
            if start + size + data_start > original_size:
                raise ValueError(f"Edited entry exceeds source ASAR size: {name}")
            copies.append((last_edited_end, start - last_edited_end, name))
            last_edited_end = start + size
            data = modified[name]
            item["size"] = len(data)
            offset_change += item["size"] - size

        raw_json = json.dumps(index, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        padding = b"\0" * (-len(raw_json) % 4)
        payload_size = len(raw_json) + len(padding) + 4
        header = HEADER.pack(4, payload_size + 4, payload_size, len(raw_json))
        with target_path.open("xb") as target:
            target.write(header)
            target.write(raw_json)
            target.write(padding)
            for start, length, name in copies:
                copy_range(source, target, data_start + start, length)
                target.write(modified[name])
            source.seek(data_start + last_edited_end)
            shutil.copyfileobj(source, target, length=8 * 1024 * 1024)

    with target_path.open("rb") as target:
        new_index, new_data_start, new_hash = read_index(target)
        if new_hash != digest(raw_json):
            raise ValueError("Repacked ASAR header digest failed verification")
        if os.fstat(target.fileno()).st_size != new_data_start + original_size - data_start + offset_change:
            raise ValueError("Repacked ASAR total size failed verification")
        new_items = dict(walk_entries(new_index))
        if set(items) != set(new_items):
            raise ValueError("Repacked ASAR entry names failed verification")
        for name, entry in new_items.items():
            if "integrity" not in entry:
                continue
            target.seek(new_data_start + int(entry["offset"]))
            checksum = hashlib.sha256()
            remaining = entry["size"]
            block_size = entry["integrity"]["blockSize"]
            blocks = []
            while remaining:
                data = target.read(min(block_size, remaining))
                if not data:
                    raise ValueError(f"Repacked entry ends early: {name}")
                checksum.update(data)
                blocks.append(digest(data))
                remaining -= len(data)
            if entry["size"] == 0 and entry["integrity"]["blocks"] == [digest(b"")]:
                blocks = [digest(b"")]
            if (checksum.hexdigest() != entry["integrity"]["hash"] or
                    blocks != entry["integrity"]["blocks"]):
                raise ValueError(f"Repacked entry digest failed verification: {name}")
    return {
        "asarHeaderHash": new_hash,
        "entriesVerified": len(new_items),
        "modifiedEntries": sorted(modified),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("manifest", type=Path)
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    print(json.dumps(create(args.source, args.output, manifest), indent=2))


if __name__ == "__main__":
    main()
