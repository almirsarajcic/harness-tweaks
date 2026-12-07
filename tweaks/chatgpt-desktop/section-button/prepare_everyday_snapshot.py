#!/usr/bin/env python3
"""Check desktop profile ownership or prepare the legacy rollback snapshot."""

import argparse
import os
import shutil
import sqlite3
import subprocess
import tempfile
import time
from contextlib import closing
from pathlib import Path


HOME_DIR = Path.home()
CODEX_DATA = HOME_DIR / '.codex'
DESKTOP_PROFILE = HOME_DIR / 'Library' / 'Application Support' / 'Codex'
BACKUP_DIR = HOME_DIR / 'Library' / 'Application Support' / 'ChatGPT-Tweaked'
SNAPSHOT = BACKUP_DIR / 'before-signed-28661'
DATABASES = ('state_5.sqlite', 'thread_history_1.sqlite')
WRITER_PATHS = (
    '/Applications/ChatGPT-Tweaks.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT-old.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT/ChatGPT-Tweaked.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT/ChatGPT-Stock.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT/Demos/ChatGPT-Stock-Demo.app/Contents/MacOS/ChatGPT',
    '/Applications/ChatGPT/Demos/ChatGPT-Tweaks.app/Contents/MacOS/ChatGPT',
    str(HOME_DIR / 'Areas/ChatGPT-Section-Demo/ChatGPT-Tweaks.app/Contents/MacOS/ChatGPT'),
)


def open_file_pids(files):
    paths = [str(path) for path in files if path.exists()]
    if not paths:
        return set()
    active = subprocess.run(
        ['/usr/sbin/lsof', '-t', *paths],
        capture_output=True,
        text=True,
        check=False,
    )
    if active.returncode not in (0, 1) or active.stderr:
        raise RuntimeError('Could not confirm the everyday profile is idle.')
    return {int(pid) for pid in active.stdout.split()}


def require_idle_profile():
    processes = subprocess.check_output(['/bin/ps', '-axo', 'comm='], text=True)
    if any(line.strip() in WRITER_PATHS for line in processes.splitlines()):
        raise RuntimeError('Quit the ChatGPT desktop windows before switching the everyday profile.')

    files = [CODEX_DATA / name for name in DATABASES]
    files.extend(CODEX_DATA.glob('*.sqlite-wal'))
    files.append(DESKTOP_PROFILE / 'Default' / 'Cookies')
    if open_file_pids(files):
        raise RuntimeError('The everyday profile is still in use by a Codex process. Wait for it to exit, then reopen this launcher.')


def desktop_lock_pid(profile):
    try:
        lock = (profile / 'SingletonLock').readlink()
    except FileNotFoundError:
        return None
    _, _, number = lock.name.rpartition('-')
    if not number.isascii() or not number.isdigit() or int(number) < 1:
        raise RuntimeError('The ChatGPT desktop profile has an unrecognized instance lock.')
    owner = subprocess.run(
        ['/bin/ps', '-ww', '-p', number, '-o', 'comm='],
        capture_output=True,
        text=True,
        check=False,
    )
    if owner.returncode not in (0, 1) or owner.stderr:
        raise RuntimeError('Could not identify the ChatGPT desktop profile owner.')
    if Path(owner.stdout.strip()).name in ('ChatGPT', 'Codex'):
        return int(number)
    return None


def wait_for_desktop_profile(profile, timeout=5):
    """Only the Electron profile needs exclusive ownership for a renderer switch."""
    cookies = [profile / 'Default' / name for name in
               ('Cookies', 'Cookies-wal', 'Network/Cookies', 'Network/Cookies-wal')]
    deadline = time.monotonic() + timeout
    while True:
        lock_pid = desktop_lock_pid(profile)
        owners = {lock_pid} if lock_pid else open_file_pids(cookies)
        if not owners:
            return
        if time.monotonic() >= deadline:
            pids = ', '.join(str(pid) for pid in sorted(owners))
            raise RuntimeError(f'The ChatGPT desktop profile is still open (PID {pids}).')
        time.sleep(0.25)


def verify_snapshot(snapshot):
    store = snapshot / 'local'
    if not all((store / name).is_dir() for name in ('sessions', 'archived_sessions')):
        raise RuntimeError('Rollback snapshot is missing the session directories.')
    if not (snapshot / 'profile' / 'Local State').is_file():
        raise RuntimeError('Rollback snapshot is missing the desktop profile.')
    for name in DATABASES:
        database = store / name
        with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as conn:
            if not conn.execute("SELECT 1 FROM sqlite_schema WHERE type='table' LIMIT 1").fetchone():
                raise RuntimeError(f'Rollback snapshot is missing tables in {name}.')


def prepare_snapshot():
    if not all((CODEX_DATA / name).is_file() for name in DATABASES) or not DESKTOP_PROFILE.is_dir():
        raise RuntimeError('The everyday Codex data and desktop profile are required.')
    require_idle_profile()
    if SNAPSHOT.exists():
        verify_snapshot(SNAPSHOT)
        return

    BACKUP_DIR.mkdir(mode=0o700, exist_ok=True)
    if BACKUP_DIR.is_symlink() or BACKUP_DIR.stat().st_dev != CODEX_DATA.stat().st_dev:
        raise RuntimeError('The rollback folder must be on the same local volume as the everyday data.')
    staged = Path(tempfile.mkdtemp(prefix='rollback-', dir=BACKUP_DIR))
    try:
        local = staged / 'local'
        local.mkdir(mode=0o700)
        sources = sorted(path for path in CODEX_DATA.iterdir() if path.is_file() and not path.name.endswith('.lock'))
        sources.extend(CODEX_DATA / name for name in ('sessions', 'archived_sessions', 'sqlite'))
        subprocess.run(['/bin/cp', '-cRp', *(str(path) for path in sources), str(local)], check=True)
        subprocess.run(['/bin/cp', '-cRp', str(DESKTOP_PROFILE), str(staged / 'profile')], check=True)
        require_idle_profile()
        verify_snapshot(staged)
        staged.rename(SNAPSHOT)
    finally:
        if staged.exists():
            shutil.rmtree(staged)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check-desktop-profile', type=Path, metavar='PATH',
                        help='Wait for the Electron profile to become free')
    args = parser.parse_args()
    os.umask(0o077)
    try:
        if args.check_desktop_profile:
            wait_for_desktop_profile(args.check_desktop_profile)
        else:
            prepare_snapshot()
    except (OSError, RuntimeError, sqlite3.Error, subprocess.SubprocessError) as error:
        raise SystemExit(str(error)) from None
    if not args.check_desktop_profile:
        print(f'Rollback snapshot ready at {SNAPSHOT}')
