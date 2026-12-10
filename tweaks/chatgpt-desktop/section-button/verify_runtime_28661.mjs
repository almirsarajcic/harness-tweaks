import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, realpath, rm, stat } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  options: {
    'keep-open': { type: 'boolean' },
    'reuse-test-profile': { type: 'string' },
    'check-sidebar-menu': { type: 'boolean' },
    'test-new-backend': { type: 'boolean' },
    'everyday-profile': { type: 'boolean' },
    'stock-everyday': { type: 'boolean' },
    'persistent-demo': { type: 'boolean' },
    'recording-demo': { type: 'boolean' },
    'prepared-bases': { type: 'boolean' },
    'preview-33981': { type: 'boolean' },
    'build-33981': { type: 'boolean' },
    'build-36969': { type: 'boolean' },
    'check-only': { type: 'boolean' },
  },
  allowPositionals: true,
});
const bundle = resolve(positionals[0] ?? '/Applications/ChatGPT/ChatGPT-Stock.app');
const archive = join(bundle, 'Contents/Resources/app.asar');
const preview33981 = Boolean(values['preview-33981']);
assert(!(values['build-36969'] && (preview33981 || values['build-33981'])), 'Select one app build');
const appBuild = values['build-36969'] ? 36969 : preview33981 || values['build-33981'] ? 33981 : 28661;
const splitArchive = appBuild !== 28661;
const webviewArchive = splitArchive ? join(bundle, 'Contents/Resources/webview.asar') : archive;
const runtimePath = {
  28661: '/assets/348410.136819d3b7.js',
  33981: '/assets/348410.747e20d74f.js',
  36969: '/assets/348410.9d4100e689.js',
}[appBuild];
const identity = 'anchor apple generic and identifier "com.openai.codex" and certificate leaf[subject.OU] = "2DC432GLL2"';

function verifySignature() {
  execFileSync('codesign', ['--verify', '--strict', `-R=${identity}`, bundle], { stdio: 'inherit' });
}

async function verifyNewBackend(parentPid, expectedExecutable) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const processes = execFileSync('/bin/ps', ['-axo', 'pid=,ppid=,comm='], { encoding: 'utf8' });
    for (const line of processes.split('\n')) {
      const [, pid, parent, executable] = line.trim().match(/^(\d+)\s+(\d+)\s+(.*)$/) ?? [];
      if (Number(parent) !== parentPid || resolve(executable) !== expectedExecutable) continue;
      const command = execFileSync('/bin/ps', ['-ww', '-p', pid, '-o', 'command='], { encoding: 'utf8' });
      if (/\sapp-server(?:\s|$)/.test(command)) return;
    }
    await delay(250);
  }
  throw new Error('The desktop app did not start the expected newer signed Codex backend.');
}

async function loadReplacements({ preparedBases }) {
  const extraction = `
import importlib, json, sys
from pathlib import Path
import build
sys.path.insert(0, str(build.DEFAULT_TOOLS))
from repack_asar import apply_replacements, read_index, walk_entries
app_build = int(sys.argv[2])
split_build = importlib.import_module(f"build_{app_build}") if app_build != 28661 else None
if split_build:
    with Path(sys.argv[3]).open('rb') as main_archive:
        if read_index(main_archive)[2] != split_build.APP_HEADER:
            raise SystemExit(f"Unexpected build {app_build} app.asar header")
expected = split_build.HEADER if split_build else build.HEADER
with Path(sys.argv[1]).open('rb') as archive:
    index, data_start, header = read_index(archive)
    if header != expected:
        raise SystemExit(f'Unexpected signed renderer archive header: {header}')
    entries = dict(walk_entries(index))
    changes = (split_build.archive_rules(archive, data_start, entries) if split_build
        else build.changes(build.stock_section_icon(archive, data_start, entries)))
    original = {}
    for name in changes:
        entry = entries[name]
        archive.seek(data_start + int(entry['offset']))
        original[name] = archive.read(entry['size']).decode()
    patched = apply_replacements(archive, data_start, entries, changes)
    print(json.dumps([(original[name], replacement.decode()) for name, replacement in patched.items()]))
`;
  let chunks;
  try {
    chunks = JSON.parse(execFileSync('python3', ['-B', '-c', extraction, webviewArchive, String(appBuild), archive], {
      cwd: import.meta.dirname,
      env: { ...process.env, CHATGPT_TWEAK_WORKFLOW_DEMO: preparedBases ? '1' : '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 16 * 1024 * 1024,
    }));
  } catch (error) {
    const message = String(error.stderr ?? '').trim();
    if (!message.startsWith('Unexpected signed renderer archive header:') && message !== `Unexpected build ${appBuild} app.asar header`) throw error;
    const build = execFileSync('/usr/libexec/PlistBuddy', ['-c', 'Print CFBundleVersion', join(bundle, 'Contents/Info.plist')], { encoding: 'utf8' }).trim();
    console.error(`This launcher expects build ${appBuild}. This app is build ${build}. ${message}`);
    console.error('No tweaks were loaded. Open the updated ChatGPT app directly for the stock interface.');
    process.exit(1);
  }
  const load = source => import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  const factories = {};
  const chunkIds = new Set();
  for (const [stock, patched] of chunks) {
    const [before, after] = await Promise.all([load(stock), load(patched)]);
    assert.deepEqual(after.__rspack_esm_ids, before.__rspack_esm_ids);
    for (const id of after.__rspack_esm_ids) chunkIds.add(id);
    assert.deepEqual(Object.keys(after.__webpack_modules__), Object.keys(before.__webpack_modules__));
    const changes = Object.entries(after.__webpack_modules__).filter(
      ([id, factory]) => String(factory) !== String(before.__webpack_modules__[id]),
    );
    assert(changes.length > 0, 'Expected at least one replacement factory in each changed chunk');
    for (const [id, factory] of changes) {
      assert.equal(factories[id], undefined, `Factory ${id} was registered twice`);
      factories[id] = String(factory);
    }
  }
  return { factories, chunkIds: [...chunkIds] };
}

function debuggerPipe(app) {
  const input = app.stdio[3];
  const output = app.stdio[4];
  const pending = new Map();
  let nextId = 0;
  let buffer = '';
  let disconnectError;
  function disconnect(error) {
    if (disconnectError) return;
    disconnectError = error;
    for (const complete of pending.values()) complete(undefined, error);
  }
  for (const stream of [input, output]) {
    stream.on('error', disconnect);
    stream.on('close', () => disconnect(new Error('Debugger pipe closed')));
  }
  output.setEncoding('utf8').on('data', data => {
    if (disconnectError) return;
    buffer += data;
    for (let end; (end = buffer.indexOf('\0')) >= 0;) {
      let response;
      try {
        response = JSON.parse(buffer.slice(0, end));
      } catch (error) {
        disconnect(new Error('Invalid response on debugger pipe', { cause: error }));
        return;
      }
      buffer = buffer.slice(end + 1);
      pending.get(response.id)?.(response);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    if (disconnectError) return reject(disconnectError);
    const id = ++nextId;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Debugger timed out during ${method}`));
    }, 8000);
    pending.set(id, (response, error) => {
      clearTimeout(timeout);
      pending.delete(id);
      if (error) reject(error);
      else if (response.error) reject(new Error(`${method}: ${response.error.message}`));
      else resolve(response.result);
    });
    input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  return { send, isClosed: () => Boolean(disconnectError) };
}

function bootstrap(factories) {
  const definitions = Object.entries(factories).map(([id, source]) =>
    source.startsWith(`${id}(`) ? source : `${JSON.stringify(id)}:(${source})`);
  return `globalThis.sectionRuntimeCheck = (async () => {
    ${recordingFixture ? `globalThis.sectionRecordingFixture = ${JSON.stringify(recordingFixture)};` : ''}
    const { __webpack_require__: runtime } = await import(${JSON.stringify(runtimePath)});
    const replacements = {${definitions.join(',')}};
    for (const id of Object.keys(replacements)) {
      if (Object.hasOwn(runtime.c,id)) throw new Error('Module already executed: ' + id);
    }
    for (const [id, factory] of Object.entries(replacements)) {
      let value = runtime.m[id] ? factory : undefined;
      Object.defineProperty(runtime.m, id, {
        configurable: true,
        enumerable: true,
        get: () => value,
        set: original => { value = original ? factory : original; },
      });
    }
    return Object.keys(replacements);
  })();
  globalThis.sectionRuntimeCheck.catch(() => {});`;
}

async function checkRecentsMenu(call) {
  const evaluate = async expression => {
    const reply = await call('Runtime.evaluate', { expression, returnByValue: true });
    return reply.result?.value;
  };
  for (let attempt = 0; attempt < 40; attempt++) {
    const buttonCheck = await evaluate(`(() => {
      const recents = Array.from(document.querySelectorAll('button, span, h2, h3'))
        .find(element => element.textContent.trim() === 'Recents');
      if (!recents) return false;
      const button = Array.from(document.querySelectorAll('button[aria-label="Section"]'))
        .find(element => (recents.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0);
      if (!button) return false;
      const glyph = [...button.querySelectorAll('svg path')];
      button.click();
      return { listIcon: glyph.length === 6 &&
        glyph[0].getAttribute('d').startsWith('M13.3336 11.4766') };
    })()`);
    if (buttonCheck) {
      console.log(`Recents Section button uses the stock list icon: ${buttonCheck.listIcon}.`);
      for (let check = 0; check < 20; check++) {
        await delay(200);
        const opened = await evaluate(`Array.from(document.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], button, [role="option"]'))
          .some(node => node.textContent.trim().startsWith('New section') && node.getBoundingClientRect().width > 0)`);
        if (opened) {
          console.log('Recents Section picker opened.');
          return;
        }
      }
      console.log('Recents Section button clicked, but no menu items were detected.');
      return;
    }
    await delay(250);
  }
  console.log('The signed window did not show a Section button under Recents.');
}

async function patchWindow(send, target, factories, chunkIds) {
  const { sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: bootstrap(factories) });
  await call('Runtime.evaluate', { expression: 'setTimeout(() => location.reload(), 0); void 0' });
  const expression = `globalThis.sectionRuntimeCheck?.then(async ids => {
    const { __webpack_require__: runtime } = await import(${JSON.stringify(runtimePath)});
    await Promise.all(${JSON.stringify(chunkIds)}.map(id => runtime.e(id)));
    const expected = ${JSON.stringify(factories)};
    return ids.map(id => ({
      id,
      exactReplacement: String(runtime.m[id]) === expected[id],
      executed: Object.hasOwn(runtime.c, id),
    }));
  })`;
  let checked;
  for (let attempt = 0; attempt < 50 && !checked; attempt++) {
    await delay(200);
    const reply = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (reply.exceptionDetails?.text === 'Uncaught (in promise)') {
      throw new Error(reply.exceptionDetails.exception?.description ?? reply.exceptionDetails.text);
    }
    checked = reply.result?.value;
  }
  assert.deepEqual(checked?.map(item => item.id), Object.keys(factories));
  assert(checked.every(item => item.exactReplacement), JSON.stringify(checked));
  return call;
}

const stockEveryday = Boolean(values['stock-everyday']);
const recordingDemo = Boolean(values['recording-demo']);
const persistentDemo = Boolean(values['persistent-demo'] || recordingDemo);
assert(!(values['persistent-demo'] && recordingDemo), 'Select only one disposable demo profile');
const everyday = Boolean(values['everyday-profile'] || stockEveryday);
const reused = values['reuse-test-profile'];
const preparedBases = persistentDemo || Boolean(values['prepared-bases']);
if (preview33981) {
  assert(!everyday, 'Use --build-33981 for the everyday profile');
}
if (splitArchive) {
  assert(!stockEveryday && !persistentDemo && !preparedBases && !values['test-new-backend'],
    `The ${appBuild} port uses the bundled backend and its available tweak groups`);
}
if (values['prepared-bases']) {
  assert(!stockEveryday && !persistentDemo && !reused, 'Use --prepared-bases with a fresh isolated profile or the signed tweaked everyday launcher');
}
const newerBundle = '/Users/almirsarajcic/Library/Application Support/ChatGPT-Desktop-28661/Backend/0.171.0-alpha.13.2';
const newerCli = `${newerBundle}/bin/codex`;
const newerExecutable = `${newerBundle}/CodexCLI.app/Contents/MacOS/codex`;
const useNewBackend = (everyday && !splitArchive) || values['test-new-backend'];
const expectedHome = '/Users/almirsarajcic';
if (persistentDemo) {
  assert(values['keep-open'], 'Persistent demo mode requires --keep-open');
  assert(!everyday && !reused && !values['test-new-backend'] && !values['check-sidebar-menu'], 'Persistent demo mode cannot use everyday or test options');
  assert.equal(bundle, '/Applications/ChatGPT/Demos/ChatGPT-Tweaks.app', 'Persistent demo requires the exact demo bundle');
  assert.equal(homedir(), expectedHome, 'Unexpected user home');
}
if (everyday) {
  assert(values['keep-open'] || values['check-only'], 'Everyday mode requires --keep-open');
  assert(!(stockEveryday && values['everyday-profile']), 'Select one everyday mode');
  assert.equal(bundle, stockEveryday ? '/Applications/ChatGPT/ChatGPT-Stock.app' : '/Applications/ChatGPT/ChatGPT-Tweaked.app', 'Everyday mode requires its exact signed bundle');
  assert(!reused && !values['test-new-backend'] && !values['check-sidebar-menu'], 'Everyday mode cannot use test-profile or diagnostic options');
  assert.equal(homedir(), expectedHome, 'Unexpected user home');
}
verifySignature();
const { factories, chunkIds } = stockEveryday
  ? { factories: {}, chunkIds: [] }
  : await loadReplacements({ preparedBases });
if (stockEveryday) {
  execFileSync('python3', ['-B', '-c', `import sys; from pathlib import Path; import build; sys.path.insert(0,str(build.DEFAULT_TOOLS)); from repack_asar import read_index; f=Path(sys.argv[1]).open('rb'); assert read_index(f)[2] == build.HEADER`, archive], {cwd:import.meta.dirname});
}
if (values['check-only']) {
  console.log(`OpenAI signature verified. ${Object.keys(factories).length} sidebar replacements ready for build ${appBuild}.`);
  process.exit(0);
}
const temporaryDirectory = await realpath(tmpdir());
const scratch = everyday ? null : persistentDemo ? join(expectedHome, 'Library/Application Support/ChatGPT-Desktop-28661', recordingDemo ? 'TweaksRecordingDemo' : 'TweaksDemo') : reused ? await realpath(reused) : await mkdtemp(join(temporaryDirectory, 'signed-section-check-'));
if (!everyday && !persistentDemo) assert(dirname(scratch) === temporaryDirectory && basename(scratch).startsWith('signed-section-check-'),
  'The profile must belong to an isolated runtime test');
const recordingFixture = recordingDemo ? JSON.parse(await readFile(join(scratch, 'prepared-recording-fixture.json'), 'utf8')) : null;
if (recordingFixture) {
  assert.equal(await realpath(scratch), scratch, 'Recording demo must be isolated');
  assert.equal(JSON.parse(recordingFixture.key)[0], 'prepared-conversations-28661-v1');
}
let app;
let verifiedWindow = false;
const keepOpen = Boolean(values['keep-open']);
try {
  const profile = everyday ? join(expectedHome, 'Library/Application Support/Codex') : join(scratch, 'profile');
  const store = everyday ? join(expectedHome, '.codex') : join(scratch, 'local');
  if (everyday || persistentDemo) {
    for (const directory of [profile, store]) assert((await stat(directory)).isDirectory(), `Missing profile directory: ${directory}`);
    if (persistentDemo) for (const directory of [scratch, profile, store]) assert.equal(await realpath(directory), directory, 'Demo paths cannot be symlinks');
  } else if (reused) {
    for (const directory of [profile, store]) {
      assert.equal(await realpath(directory), directory, 'A test profile directory must be inside its own store');
      assert((await stat(directory)).isDirectory());
    }
  } else {
    await Promise.all([mkdir(profile), mkdir(store)]);
  }
  const env = Object.fromEntries(Object.entries(process.env).filter(
    ([key]) => !key.startsWith('CODEX_') && !key.startsWith('OPENAI_'),
  ));
  if (useNewBackend) {
    assert((await stat(newerCli)).isFile());
    const backendIdentity = 'anchor apple generic and identifier "codex" and certificate leaf[subject.OU] = "2DC432GLL2"';
    execFileSync('codesign', ['--verify', '--deep', '--strict', `-R=${backendIdentity}`, `${newerBundle}/CodexCLI.app`], { stdio: 'inherit' });
    const manifestBytes = await readFile(`${newerBundle}/codex-package.json`);
    const digest = bytes => createHash('sha256').update(bytes).digest('hex');
    assert.equal(digest(manifestBytes), '0ea172458443f2e5101fb7edf4bd0c2b640d871bb8866c10555c38c30db17f01', 'Unexpected backend manifest');
    assert.equal(digest(await readFile(newerCli)), '50ab38ba21d0d9f8346f32f41848382f15b556190f3c7a07e885a4fb73e379c8', 'Unexpected backend wrapper');
    const executableHash = execFileSync('/usr/bin/shasum', ['-a', '256', newerExecutable], {encoding:'utf8'}).split(/\s/)[0];
    assert.equal(executableHash, 'e1c3d034b7fd295d160d6ab412357f9c54241c8ed7a2a861f4730b8a4dd88ddb', 'Unexpected backend executable');
    const manifest = JSON.parse(manifestBytes);
    assert.equal(manifest.version, '0.171.0-alpha.13.2', 'Unexpected newer backend version');
    assert.equal(manifest.entrypoint, 'bin/codex');
    env.CODEX_CLI_PATH = newerCli;
    console.log(`${everyday ? 'Everyday' : 'Disposable test'} backend override: ${newerCli}`);
  }
  if (splitArchive || everyday) {
    try {
      const profileCheck = join(import.meta.dirname, 'prepare_everyday_snapshot.py');
      execFileSync('python3', ['-B', profileCheck, ...(splitArchive ? ['--check-desktop-profile', profile] : [])], { stdio: 'inherit' });
    } catch (error) {
      if (error.status === 1) process.exit(1);
      throw error;
    }
  }
  app = spawn(join(bundle, 'Contents/MacOS/ChatGPT'), [
    `--user-data-dir=${profile}`, ...(everyday ? [] : ['--use-mock-keychain']), ...(stockEveryday ? [] : ['--remote-debugging-pipe']),
  ], {
    env: { ...env, CODEX_HOME: store, CODEX_ELECTRON_USER_DATA_PATH: profile },
    stdio: stockEveryday ? 'ignore' : ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'],
  });
  if (stockEveryday) {
    await verifyNewBackend(app.pid, newerExecutable);
    verifySignature();
    console.log(`Signed stock everyday window started (PID ${app.pid}); newer backend verified.`);
    await once(app, 'exit');
    process.exitCode = app.exitCode ?? 1;
  } else {
  const { send, isClosed } = debuggerPipe(app);
  await send('Browser.getVersion');
  const handled = new Set();
  let discoveryInterrupted = false;
  const listWindows = async () => {
    const { targetInfos } = await send('Target.getTargets');
    return targetInfos.filter(target => target.type === 'page' && target.url.startsWith('app://-/'));
  };
  const firstWindowDeadline = Date.now() + 25_000;
  while (app.exitCode === null && app.signalCode === null) {
    let windows;
    try {
      windows = await listWindows();
    } catch (error) {
      if (app.exitCode !== null || app.signalCode !== null) break;
      if (!verifiedWindow || !keepOpen) throw error;
      if (isClosed()) {
        console.warn(`Sidebar debugger disconnected. The launcher left ChatGPT running. New windows may need a clean relaunch. (${error.message})`);
        break;
      }
      if (!discoveryInterrupted) console.warn(`Sidebar window discovery paused. ChatGPT stays open while the launcher retries. (${error.message})`);
      discoveryInterrupted = true;
      await delay(500);
      continue;
    }
    if (discoveryInterrupted) {
      console.log('Sidebar window discovery resumed.');
      discoveryInterrupted = false;
    }
    for (const target of windows) {
      if (handled.has(target.targetId)) continue;
      try {
        const call = await patchWindow(send, target, factories, chunkIds);
        if (useNewBackend && !verifiedWindow) await verifyNewBackend(app.pid, newerExecutable);
        verifySignature();
        verifiedWindow = true;
        handled.add(target.targetId);
        console.log(`${Object.keys(factories).length} sidebar replacements registered after reload. OpenAI signature verified.`);
        if (!keepOpen) break;
        if (!persistentDemo || new URL(target.url).pathname === '/index.html') await call('Page.bringToFront');
        console.log(`Signed ${everyday ? 'everyday' : 'test'} window open (PID ${app.pid})${scratch ? ` in ${scratch}` : ''}.`);
        if (values['check-sidebar-menu']) await checkRecentsMenu(call);
      } catch (error) {
        if (app.exitCode !== null || app.signalCode !== null) break;
        if (verifiedWindow && keepOpen) {
          // A reload may already have been sent. Avoid a second reload of this window.
          handled.add(target.targetId);
          console.warn(`Sidebar setup or verification did not finish for one window. ChatGPT stays open. (${error.message})`);
          continue;
        }
        const stillOpen = (await listWindows()).some(window => window.targetId === target.targetId);
        if (stillOpen) throw error;
      }
    }
    if (!keepOpen && verifiedWindow) break;
    assert(verifiedWindow || Date.now() < firstWindowDeadline, 'No signed app renderer could be patched');
    await delay(500);
  }
  assert(verifiedWindow, 'The signed app exited before a sidebar replacement was verified');
  }
} finally {
  if (app && app.exitCode === null && app.signalCode === null) {
    const exited = once(app, 'exit');
    if (!keepOpen || !verifiedWindow) app.kill('SIGTERM');
    await exited;
  }
  if (!everyday && !persistentDemo && !reused) await rm(scratch, { recursive: true, force: true, maxRetries: 3 });
}
