import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {replacements} from './mentions-41015.mjs';

const archive = await readFile(process.argv[2]);
const entries = JSON.parse(archive.subarray(16, 16 + archive.readUInt32LE(12))).files.webview.files.assets.files.async.files;
const start = 8 + archive.readUInt32LE(4);
const factories = await replacements(async name => {
  const item = entries[name];
  assert(item, name);
  const bytes = archive.subarray(start + Number(item.offset), start + Number(item.offset) + item.size);
  return (await import('data:text/javascript;base64,' + bytes.toString('base64'))).__webpack_modules__;
});
for (const source of Object.values(factories)) new Function('return ({' + source + '})');
assert.match(factories.E9M9, /e\.id==="threads"\|\|e\.id==="plugins"/);
assert.match(factories.E9M9, /e\.harnessInstalled===true/);
const block = factories.E9M9.match(/if\(null!=eu&&null==P&&\["new","local"\]\.includes\(er\.value\.kind\)\)\{eh=.*?;ea=\[\]\}/)[0];
const filter = new Function('eu', 'P', 'er', 'eh', 'eg', 'ea', block + ';return {eh,eg,el:ea}');
const sections = [{id: 'threads', items: [{key: 'local'}]}, {id: 'plugins', items: [{harnessInstalled: true}, {harnessInstalled: false}]}, {id: 'files', items: [{}]}];
const plugins = [{plugin: {installed: true}}, {plugin: {installed: false}}];
const filtered = filter(1, null, {value: {kind: 'new'}}, sections, plugins, [{}]);
assert.deepEqual(filtered.eh.map(e => e.id), ['threads', 'plugins']);
assert.equal(filtered.eh[1].items.length, 1);
assert.equal(filtered.eg.length, 1);
assert.deepEqual(filtered.el, []);
for (const [activation, source, context] of [[null, null, {value: {kind: 'new'}}], [1, {}, {value: {kind: 'new'}}], [1, null, {value: {kind: 'chatgpt'}}]]) assert.deepEqual(filter(activation, source, context, sections, plugins, []), {eh: sections, eg: plugins, el: []});

assert.match(factories.KMx9, /harnessLocal&&0===el\.length\?ev/);
assert.match(factories.KMx9, /e\.hostId===h\.f/);
await assert.rejects(replacements(async () => ({E9M9() {}, xAmH() {}, KMx9() {}})), /Unexpected mention factory/);
console.log('Mention replacement checks passed');
