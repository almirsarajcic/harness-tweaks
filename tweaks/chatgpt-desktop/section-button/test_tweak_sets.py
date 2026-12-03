"""Check that selectable tweaks compose against an exact stock 28661 archive."""

import argparse
from copy import deepcopy
from itertools import combinations
import subprocess
import sys
from unittest.mock import patch

import build
from project_base_actions import PROMPT_SNAPSHOT

sys.path.insert(0, str(build.DEFAULT_TOOLS))
from repack_asar import apply_replacements, read_index, walk_entries


INDEPENDENT = (
    "chat-row-actions",
    "composer-mentions",
    "multi-select",
    "section-navigation",
    "sidebar-rail",
    "hide-dot-new-chat",
)


def selections():
    for size in range(1, len(INDEPENDENT) + 1):
        for subset in combinations(INDEPENDENT, size):
            yield subset, "0"
            if "chat-row-actions" in subset:
                yield (*subset, "base-actions"), "0"
                yield (*subset, "base-actions"), "1"


def verify(archive):
    index, start, digest = read_index(archive)
    if digest != build.HEADER:
        raise ValueError(f"Unexpected source ASAR header digest: {digest}")
    entries = dict(walk_entries(index))
    icon = build.stock_section_icon(archive, start, entries)
    total = 0
    for names, workflow in selections():
        selection = ",".join(names)
        with patch.dict(
            "os.environ",
            CHATGPT_TWEAK_SET=selection,
            CHATGPT_TWEAK_WORKFLOW_DEMO=workflow,
            CHATGPT_TWEAK_PROMPT_SOURCE=str(PROMPT_SNAPSHOT),
        ):
            rules = build.changes(icon)
        try:
            # The repacker updates entry digests for the selected replacement files.
            copied_entries = {name: deepcopy(entries[name]) for name in rules}
            for content in apply_replacements(archive, start, copied_entries, rules).values():
                subprocess.run(["node", "--input-type=module", "--check"], input=content, check=True)
        except (ValueError, subprocess.CalledProcessError) as error:
            raise RuntimeError(f"Failed {selection} with workflow mode {workflow}") from error
        total += 1

    for excluded, flag in (
        (None, None),
        ("hide-dot-new-chat", "CHATGPT_TWEAK_HIDE_DOT"),
        ("base-actions", "CHATGPT_TWEAK_BASE_ACTIONS"),
    ):
        names = (*INDEPENDENT, "base-actions")
        defaults = {"CHATGPT_TWEAK_PROMPT_SOURCE": str(PROMPT_SNAPSHOT)}
        if flag:
            defaults[flag] = "0"
        with patch.dict("os.environ", defaults, clear=True):
            legacy = build.changes(icon)
            with patch.dict("os.environ", CHATGPT_TWEAK_SET=",".join(name for name in names if name != excluded)):
                assert build.changes(icon) == legacy

    for invalid in ("", "unknown", "chat-row-actions,", "base-actions"):
        with patch.dict("os.environ", CHATGPT_TWEAK_SET=invalid):
            try:
                build.changes(icon)
            except ValueError:
                continue
            raise AssertionError(f"Accepted invalid selection {invalid!r}")

    print(f"Verified stock matches and JavaScript syntax for {total} selections. Rejected 4 invalid selections.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=argparse.FileType("rb"))
    args = parser.parse_args()
    with args.archive:
        verify(args.archive)
