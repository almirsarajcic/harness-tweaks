const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const vm = require('node:vm');

const fixture = process.argv[2];
const build = process.argv[3] ?? '33981';
assert(fixture, 'Pass the fixture archive');
assert(['33981', '36969'].includes(build), 'Pass a supported split archive build');
const chunk = execFileSync('python3', ['-B', '-c', `
import importlib, sys
from build import DEFAULT_TOOLS
ROW = importlib.import_module(f"build_{sys.argv[2]}").ROW
sys.path.insert(0, str(DEFAULT_TOOLS))
from repack_asar import read_index, walk_entries

with open(sys.argv[1], "rb") as archive:
    index, start, _ = read_index(archive)
    row = dict(walk_entries(index))[ROW]
    archive.seek(start + int(row["offset"]))
    sys.stdout.buffer.write(archive.read(row["size"]))
`, path.resolve(fixture), build], { cwd: __dirname, encoding: 'utf8' });

const helper = `tweak${build}`;
const start = chunk.indexOf(`function ${helper}OrderMenu`);
const end = chunk.indexOf(build === '36969' ? 'function eD(e)' : 'function eK(e)', start);
assert(start >= 0 && end > start);
const node = (type, props) => ({ type, props });
const context = {
  o: { Fragment: 'fragment', jsx: node, jsxs: node },
  eA: { $: 'nativeButton' }, C: { ibM: 'linkIcon' }, x: { t: 'nativeMenu' },
};
Object.assign(context, { ek: context.eA, y: context.C, A: context.x });
const { order, actions, isBase, forkChoices } = vm.runInNewContext(
  chunk.slice(start, end) + `\n({ order: ${helper}OrderMenu, actions: ${helper}RowActions, isBase: ${helper}IsBaseTitle, forkChoices: ${helper}ForkChoices })`,
  context,
);

function checkMultiSelection() {
  const start = chunk.indexOf('const tweak36969Selections');
  const end = chunk.indexOf('let A=(0,r.vP)(d.u,null)', start);
  assert(start >= 0 && end > start);
  const document = new EventTarget();
  const scope = { keys: new Set(['open-chat']), get: () => scope.keys };
  const { toggle, hasSelection } = vm.runInNewContext(
    chunk.slice(start, end) + '\n({ toggle: tweak36969ToggleSelection, hasSelection: tweak36969HasSelection })',
    { document, AbortController, v: { iS: (scope, keys) => { scope.keys = keys; } } },
  );
  assert.equal(hasSelection(scope), false);
  toggle(scope, 'second-chat');
  toggle(scope, 'third-chat');
  assert.deepEqual([...scope.keys], ['second-chat', 'third-chat']);
  toggle(scope, 'second-chat');
  assert.deepEqual([...scope.keys], ['third-chat']);
  document.dispatchEvent(Object.assign(new Event('keydown'), { key: 'Escape' }));
  assert.equal(scope.keys.size, 0);
  assert.equal(hasSelection(scope), false);
}

async function main() {
  const fork = { id: 'fork', onSelect() {} };
  const project = { id: 'move-thread-to-project', submenu: [] };
  const archive = { id: 'archive-thread', onSelect() {} };
  const [first, second, divider, last] = order([archive, fork, project]);
  assert.deepEqual([first, second, last], [fork, project, archive]);
  assert.equal(divider.type, 'separator');
  assert(isBase('Base · Example · editorial · v1'));
  assert(isBase('Base: Example'));
  assert(!isBase('Base · Example · v1 (2)'));
  assert(!isBase('Draft about the base'));
  const forkLocal = { id: 'fork-into-local', onSelect() {} };
  const forkWorktree = { id: 'fork-into-worktree', enabled: false, onSelect() {} };
  assert.deepEqual(Array.from(forkChoices([{ id: 'fork', submenu: [forkLocal, forkWorktree] }])), [forkLocal]);
  assert.deepEqual(Array.from(forkChoices([archive, forkLocal])), [forkLocal]);
  assert.equal(forkChoices([{ id: 'fork', enabled: false, submenu: [forkLocal] }]).length, 0);
  const section = { checked: true, onSelect() {} };
  const sectionMenu = { id: 'move-to-custom-section', submenu: [section] };
  let copied = false;
  let stopped = false;
  const beforeOpen = () => {};
  const more = {};
  const tree = actions({
    copy: () => { copied = true; },
    getItems: async surface => {
      assert.equal(surface, 'context-menu');
      return [sectionMenu];
    },
    beforeOpen,
    more,
  });
  const [noFork, copy, wrapper, nativeMore] = tree.props.children;
  assert.equal(noFork, null);
  const source = 'prepared-chat';
  const baseTree = actions({ forkSource: source, getItems: () => [] });
  assert.equal(baseTree.props.children[0].props.source, source);
  copy.props.onClick({ stopPropagation: () => { stopped = true; } });
  assert(copied && stopped);
  assert.equal(nativeMore, more);
  const picker = wrapper.props.children;
  assert.equal(picker.props.onBeforeOpen, beforeOpen);
  assert.equal((await picker.props.getItems())[0], section);
  assert.equal(picker.props.children.props['aria-label'], 'Section');
  if (build === '36969') checkMultiSelection();
  console.log(`Verified the compiled build ${build} wrapper with fixture menu and copy callbacks.`);
}

main().catch(error => { console.error(error); process.exitCode = 1; });
