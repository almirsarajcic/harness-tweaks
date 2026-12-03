#!/usr/bin/env python3
"""Refresh the embedded Electron ASAR integrity digest of the patched bundle."""
import hashlib
import plistlib
import struct
from pathlib import Path

MAGIC = b"AGbevlPCksUGKNL8TSn7wGmJEuJsXb2A\x01\x01"
FRAMEWORK = Path("Contents/Frameworks/Codex Framework.framework/Codex Framework")
ASAR = Path("Contents/Resources/app.asar")
KEY = "Resources/app.asar"


def bundle_integrity(bundle):
    plist = plistlib.loads((bundle / "Contents/Info.plist").read_bytes())
    integrity = plist["ElectronAsarIntegrity"]
    if set(integrity) != {KEY} or integrity[KEY]["algorithm"] != "SHA256":
        raise ValueError("Unexpected ASAR integrity structure")
    expected = integrity[KEY]["hash"]
    with (bundle / ASAR).open("rb") as f:
        tag, size, header_payload, header_json_size = struct.unpack("<4I", f.read(16))
        if tag != 4 or size != header_payload + 4 or header_json_size > size:
            raise ValueError("Unexpected ASAR header structure")
        computed = hashlib.sha256(f.read(header_json_size)).hexdigest()
    if computed != expected:
        raise ValueError(f"ASAR header digest does not match Info.plist for {bundle}")
    return hashlib.sha256(f"{KEY}SHA256{computed}".encode("utf-8")).digest()


def integrity_section(f):
    f.seek(0)
    magic, _, _, _, ncmds, _, _, _ = struct.unpack("<8I", f.read(32))
    if magic != 0xfeedfacf:
        raise ValueError("Expected a single 64-bit little-endian Mach-O")
    for _ in range(ncmds):
        position = f.tell()
        cmd, size = struct.unpack("<II", f.read(8))
        if cmd == 0x19:
            segment, _, _, _, _, _, _, nsects, _ = struct.unpack("<16s4Q4I", f.read(64))
            if segment.rstrip(b"\0") == b"__DATA_CONST":
                for _ in range(nsects):
                    name, segment, _, sect_size, offset, *_ = struct.unpack("<16s16sQQ8I", f.read(80))
                    if name.rstrip(b"\0") == b"__asar_integrity":
                        if sect_size != len(MAGIC) + 32:
                            raise ValueError("Unexpected ASAR integrity digest section size")
                        return offset
        f.seek(position + size)
    raise ValueError("Missing embedded ASAR integrity section")
