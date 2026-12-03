// Focused regression checks for the build-28661 in-window selection registry.
// Run from any directory with: node test_multi_select.cjs
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const vm = require('node:vm');

const source = execFileSync('python3', ['-B', '-c', 'import multi_select; print(multi_select._registry)'], {
  cwd: __dirname,
  encoding: 'utf8',
});

// Minimal DOM fixture: closest walks through a title or icon to the native
// row button, or to one of its nested action buttons, as it does in a browser.
class Element {
  constructor(tag, attrs = {}, parent = null) {
    this.tagName = tag.toUpperCase();
    this.attrs = attrs;
    this.parentElement = parent;
    this.style = { outline: '' };
    this.dataset = {};
  }
  getAttribute(name) { return this.attrs[name] ?? null; }
  hasAttribute(name) { return Object.hasOwn(this.attrs, name); }
  contains(other) { for (let el = other; el; el = el.parentElement) if (el === this) return true; return false; }
  matches(selector) {
    return selector.split(',').some(part => {
      part = part.trim();
      if (part === 'button' || part === 'input') return this.tagName === part.toUpperCase();
      const attr = /^\[([^=\]]+)(?:=["']?([^\]"']+)["']?)?\]$/.exec(part);
      return attr ? this.hasAttribute(attr[1]) && (attr[2] === undefined || this.getAttribute(attr[1]) === attr[2]) : false;
    });
  }
  closest(selector) { for (let el = this; el; el = el.parentElement) if (el.matches(selector)) return el; return null; }
}

const windowListeners = {}, documentListeners = {}, writes = [];
const window = { addEventListener(type, fn, capture) { assert.equal(capture, true); windowListeners[type] = fn; } };
const linkIcon = () => {};
vm.runInNewContext(source, { window, Element, w: { ibM: linkIcon }, n: id => { assert.equal(id, 'aepO'); return { lW: value => writes.push(value) }; }, document: { addEventListener: (type, fn) => { documentListeners[type] = fn; } } });
const selection = window.__sectionMulti28661;

function click(target) {
  let prevented = false, stopped = false, stockOpened = false;
  windowListeners.click({ target, metaKey: true, shiftKey: false, altKey: false, ctrlKey: false,
    preventDefault() { prevented = true; }, stopImmediatePropagation() { stopped = true; } });
  // Simulate the stock navigation capture listener later in the event path.
  if (!stopped) stockOpened = true;
  return { prevented, stopped, stockOpened };
}


// Exercise the actual renderer link factories injected into each row family.
const changes = JSON.parse(execFileSync('python3', ['-B', '-c', 'import json,multi_select; print(json.dumps(multi_select.changes()))'], { cwd: __dirname, encoding: 'utf8' }));
const localReplacement = changes['webview/assets/async/364303.020d70cb36.js'].find(change => change.after.includes('nD,a.jsx,()=>')).after;
const localFactorySource = localReplacement.match(/nD,a\.jsx,(\(\)=>\{.*?\})\)$/)[1];
const nativeScopedLink = (base, host, access) => {
  const query = new URLSearchParams({ hostId: host });
  if (access != null) query.set('threadAccess', access);
  return `${base}?${query}`;
};
const localFactory = (id, host, access) => Function('r', 'tL', 'G', 'tk', 'eu', 'sectionMultiNativeLink', `return (${localFactorySource})`)(id, host, { fI: 'local-host' }, {}, { p: () => access }, nativeScopedLink)();
assert.equal(localFactory('local-id', 'local-host', undefined), 'codex://threads/local-id');
assert.equal(localFactory('remote-id', 'host-1', 'shared'), 'codex://threads/remote-id?hostId=host-1&threadAccess=shared');
assert.equal(localFactory(null, 'local-host', undefined), null);
const chatReplacement = changes['webview/assets/async/14459.e3d526c839.js'][0].after;
const chatFactorySource = chatReplacement.match(/e6,t,r\.jsx,(\(\)=>.*)\)$/)[1];
assert.equal(Function('R', `return (${chatFactorySource})`)({ id: 'chat id' })(), 'https://chatgpt.com/c/chat%20id');
assert.equal(Function('R', `return (${chatFactorySource})`)(null)(), null);

const state = { first: 'A', second: 'B' };
const calls = [];
function items(key) {
  return [{ id: 'move-to-custom-section', submenu: ['A', 'B'].map(section => ({
    id: `move-to-custom-section:${section}`, checked: state[key] === section,
    onSelect() { calls.push(`${key}:${section}`); state[key] = state[key] === section ? null : section; },
  })) }, { id: 'archive-thread' }];
}
function row(key, tag, role, link = `codex://threads/${key}`) {
  const props = selection.row(key, () => items(key), null, (_, p) => p, () => { if (link instanceof Error) throw link; return link; });
  const wrapper = new Element('div', { 'data-section-multi-key': props['data-section-multi-key'] });
  wrapper.dataset.sectionMultiKey = props['data-section-multi-key'];
  const root = new Element(tag, { 'data-app-action-sidebar-thread-id': key, ...(role ? { role } : {}) }, wrapper);
  wrapper.firstElementChild = root;
  const title = new Element('span', { 'data-thread-title': '' }, root);
  return { root, title };
}

(async () => {
  const first = row('first', 'button');
  const second = row('second', 'div', 'button');
  assert.deepEqual(click(first.title), { prevented: true, stopped: true, stockOpened: false }, 'Cmd-click must select a title inside a native button');
  assert.deepEqual(click(second.title), { prevented: true, stopped: true, stockOpened: false }, 'Cmd-click must select a title inside a role=button row');
  assert.equal(selection.active(), true);

  for (const label of ['Copy deep link', 'Section', 'Chat actions']) {
    const action = new Element('button', { 'aria-label': label }, first.root);
    const icon = new Element('svg', {}, action);
    assert.deepEqual(click(icon), { prevented: false, stopped: false, stockOpened: true }, `${label} must remain an independent action`);
    assert.equal(selection.active(), true, 'action interaction must not toggle selection');
  }

  const menu = await selection.menu('first', () => items('first'));
  assert.equal(menu.length, 2, 'batch menu contains Copy and Section');
  await menu.find(item => item.id === 'move-to-custom-section').submenu.find(item => item.id === 'move-to-custom-section:A').onSelect();
  assert.deepEqual(calls, ['second:A'], 'call the moved chat once and leave a chat already in the destination untouched');
  assert.deepEqual(state, { first: 'A', second: 'A' });
  assert.equal(selection.active(), false, 'selection clears after the action');

  click(first.title);
  click(second.title);
  const clear = await selection.menu('first', () => items('first'));
  await clear.find(item => item.id === 'move-to-custom-section').submenu.find(item => item.id === 'clear-selected-sections').onSelect();
  assert.deepEqual(calls, ['second:A', 'first:A', 'second:A'], 'clear calls each original checked action exactly once');
  assert.deepEqual(state, { first: null, second: null });
  const cloud = row('cloud', 'button', null, 'https://chatgpt.com/c/cloud-id');
  const remote = row('remote', 'button', null, 'codex://threads/remote-id?hostId=host-1&threadAccess=shared');
  const duplicate = row('duplicate', 'button', null, 'https://chatgpt.com/c/cloud-id');
  click(first.title); click(cloud.title); click(remote.title); click(duplicate.title);
  const copyMenu = await selection.menu('first', () => items('first'));
  const copy = copyMenu.find(item => item.id === 'copy-selected-deep-links');
  assert.equal(copy.enabled, true);
  assert.equal(copy.icon, linkIcon, "copy action uses the same link glyph as the row button");
  const menuElement = new Element('div', { role: 'menu' });
  const menuItem = new Element('div', { role: 'menuitem' }, menuElement);
  documentListeners.click({ target: menuItem, metaKey: false });
  copy.onSelect();
  assert.deepEqual(writes, ['codex://threads/first\nhttps://chatgpt.com/c/cloud-id\ncodex://threads/remote-id?hostId=host-1&threadAccess=shared'], 'one clipboard write with one link per unique chat');
  assert.equal(selection.active(), true, 'copy retains selection even when a menu item is clicked');
  documentListeners.keydown({ key: 'Escape' });
  const unavailable = row('unavailable', 'button', null, null);
  click(first.title); click(unavailable.title);
  const unsafe = await selection.menu('first', () => items('first'));
  assert.equal(unsafe.find(item => item.id === 'copy-selected-deep-links').enabled, false, 'do not fabricate missing links');
  unsafe.find(item => item.id === 'copy-selected-deep-links').onSelect();
  assert.equal(writes.length, 1, 'disabled copy does not write a partial list');
  documentListeners.keydown({ key: 'Escape' });
  const broken = row('broken', 'button', null, new Error('metadata unavailable'));
  click(first.title); click(broken.title);
  const fallback = await selection.menu('first', () => items('first'));
  assert.equal(fallback.find(item => item.id === 'copy-selected-deep-links').enabled, false);
  assert.ok(fallback.find(item => item.id === 'move-to-custom-section'), 'a failed link lookup must not hide Section');
  console.log('Multi-select row, batch-action, and copy-link regression checks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
