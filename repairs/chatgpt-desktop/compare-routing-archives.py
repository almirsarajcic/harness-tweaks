#!/usr/bin/env python3
"""Verify and compare the known routing and Section assets in two 30866 app copies."""

import argparse
import hashlib
import json
from pathlib import Path
import plistlib
import struct


BUILD = ("26.1120.50957", "30866")
ASSETS = (
    "109688.23593eed4b.js",
    "163341.a0e14d03d9.js",
    "631141.3916bf9abe.js",
    "959357.3003cfbf12.js",
    "977823.8755446051.js",
)
ASSET_PATH = ("webview", "assets", "async")


def asset_hashes(bundle):
    info = plistlib.loads((bundle / "Contents/Info.plist").read_bytes())
    build = (info.get("CFBundleShortVersionString"), info.get("CFBundleVersion"))
    if build != BUILD:
        raise ValueError(f"{bundle}: expected {BUILD}, found {build}")

    archive = bundle / "Contents/Resources/app.asar"
    with archive.open("rb") as reader:
        prelude_size, header_size, _, json_size = struct.unpack("<4I", reader.read(16))
        if prelude_size != 4 or not 0 < json_size <= header_size - 8 <= 64 * 1024**2:
            raise ValueError(f"{archive}: unexpected ASAR header")
        header_bytes = reader.read(json_size)
        header = json.loads(header_bytes)
        header_hash = hashlib.sha256(header_bytes).hexdigest()
        expected = info["ElectronAsarIntegrity"]["Resources/app.asar"]
        if expected != {"algorithm": "SHA256", "hash": header_hash}:
            raise ValueError(f"{archive}: header and Info.plist integrity disagree")

        for part in ASSET_PATH:
            header = header["files"][part]

        hashes = {}
        for filename in ASSETS:
            item = header["files"][filename]
            if item.get("unpacked") or item.get("link"):
                raise ValueError(f"{archive}: {filename} must be a packed asset")
            offset = int(item["offset"])
            size = int(item["size"])
            if offset < 0 or not 0 < size <= 64 * 1024**2:
                raise ValueError(f"{archive}: invalid extent for {filename}")
            reader.seek(8 + header_size + offset)
            body = reader.read(size)
            digest = hashlib.sha256(body).hexdigest()
            if len(body) != size or digest != item["integrity"]["hash"]:
                raise ValueError(f"{archive}: integrity mismatch for {filename}")
            hashes[filename] = digest

    return {"asar_header_sha256": header_hash, "assets": hashes}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("baseline", type=Path)
    parser.add_argument("candidate", type=Path)
    args = parser.parse_args()
    try:
        baseline = asset_hashes(args.baseline)
        candidate = asset_hashes(args.candidate)
    except (OSError, ValueError, KeyError, TypeError, struct.error, plistlib.InvalidFileException) as error:
        parser.exit(2, f"Cannot compare this build: {error}\n")

    print(json.dumps({
        "build": BUILD[1],
        "baseline": baseline,
        "candidate": candidate,
        "changed_assets": [
            asset for asset in ASSETS if baseline["assets"][asset] != candidate["assets"][asset]
        ],
    }, indent=2))


if __name__ == "__main__":
    main()
