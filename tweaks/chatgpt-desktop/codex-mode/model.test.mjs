import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {replacements} from './model.mjs';

const archive = await readFile(process.argv[2]);
const entries = JSON.parse(archive.subarray(16, 16 + archive.readUInt32LE(12))).files.webview.files.assets.files.async.files;
const start = 8 + archive.readUInt32LE(4);
const {Yq5H} = await replacements(async name => {
  const item = entries[name];
  assert(item, name);
  const bytes = archive.subarray(start + Number(item.offset), start + Number(item.offset) + item.size);
  return (await import('data:text/javascript;base64,' + bytes.toString('base64'))).__webpack_modules__;
});
new Function('return ({' + Yq5H + '})');
const injected = Yq5H.match(/K&&E==="local"&&null==R&&null==D&&ew\?\.models\.some\(e=>e\.model==="gpt-6-luna".*?reasoningEffort:"low"\}\);/)[0];
const select = new Function('K', 'E', 'R', 'D', 'ew', 'eU', injected + 'return eU');
const catalog = {models: [{model: 'gpt-6-luna', supportedReasoningEfforts: [{reasoningEffort: 'low'}]}]};
const original = {model: 'other', reasoningEffort: 'medium'};
assert.deepEqual(select(true, 'local', null, null, catalog, original), {model: 'gpt-6-luna', reasoningEffort: 'low'});
for (const args of [[false, 'local', null, null, catalog], [true, 'remote', null, null, catalog], [true, 'local', {model: 'other'}, null, catalog], [true, 'local', null, {model: 'other'}, catalog], [true, 'local', null, null, {models: []}], [true, 'local', null, null, {models: [{...catalog.models[0], hidden: true}]}], [true, 'local', null, null, {models: [{model: 'gpt-6-luna', supportedReasoningEfforts: []}]}]]) assert.deepEqual(select(...args, original), original);
await assert.rejects(replacements(async () => ({Yq5H() {}})), /Unexpected model picker factory/);
console.log('Model picker replacement checks passed');
