"""Keep 33981's renderer switch independent of the shared Codex store."""

import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import prepare_everyday_snapshot as snapshot


class LaunchProfileTest(unittest.TestCase):
    def test_renderer_switch_checks_desktop_files_only(self):
        with tempfile.TemporaryDirectory() as directory:
            profile = Path(directory) / "profile"
            with patch.object(snapshot, "open_file_pids", return_value=set()) as owners:
                snapshot.wait_for_desktop_profile(profile, timeout=0)

            files = owners.call_args.args[0]
            self.assertTrue(files)
            self.assertTrue(all(path.is_relative_to(profile) for path in files))
            self.assertIn(profile / "Default/Cookies", files)

    def test_active_desktop_lock_still_blocks_a_second_window(self):
        with tempfile.TemporaryDirectory() as directory:
            profile = Path(directory)
            (profile / "SingletonLock").symlink_to("test-host-123")
            running = subprocess.CompletedProcess([], 0, "/Applications/ChatGPT.app/Contents/MacOS/ChatGPT\n", "")
            with patch.object(snapshot.subprocess, "run", return_value=running):
                with self.assertRaisesRegex(RuntimeError, "desktop profile is still open.*123"):
                    snapshot.wait_for_desktop_profile(profile, timeout=0)

    def test_cookie_owner_still_blocks_after_instance_lock_disappears(self):
        with tempfile.TemporaryDirectory() as directory:
            with patch.object(snapshot, "open_file_pids", return_value={456}):
                with self.assertRaisesRegex(RuntimeError, "desktop profile is still open.*456"):
                    snapshot.wait_for_desktop_profile(Path(directory), timeout=0)

    def test_stale_desktop_lock_can_be_reaped_by_electron(self):
        with tempfile.TemporaryDirectory() as directory:
            profile = Path(directory)
            (profile / "SingletonLock").symlink_to("test-host-123")
            unrelated = subprocess.CompletedProcess([], 0, "/usr/bin/python3\n", "")
            with patch.object(snapshot.subprocess, "run", return_value=unrelated):
                snapshot.wait_for_desktop_profile(profile, timeout=0)
            self.assertEqual((profile / "SingletonLock").readlink(), Path("test-host-123"))


if __name__ == "__main__":
    unittest.main()
