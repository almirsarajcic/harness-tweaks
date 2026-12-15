import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {replacements} from './model-41015.mjs';

const archive = await readFile(process.argv[2]);
const entries = JSON.parse(archive.subarray(16, 16 + archive.readUInt32LE(12))).files.webview.files.assets.files.async.files;
const start = 8 + archive.readUInt32LE(4);
const {GjiL} = await replacements(async name => {
  const item = entries[name];
  assert(item, name);
  const bytes = archive.subarray(start + Number(item.offset), start + Number(item.offset) + item.size);
  return (await import('data:text/javascript;base64,' + bytes.toString('base64'))).__webpack_modules__;
});
new Function('return ({' + GjiL + '})');
const injected = GjiL.match(/Y&&null==E&&M==="local"&&null==N&&null==O&&eM\?\.models\.some\(e=>e\.model==="gpt-6-luna".*?reasoningEffort:"low"\}\),/)[0];
const select = new Function('Y', 'E', 'M', 'N', 'O', 'eM', 'eU', injected + 'void 0;return eU');
const catalog = {models: [{model: 'gpt-6-luna', supportedReasoningEfforts: [{reasoningEffort: 'low'}]}]};
const original = {model: 'other', reasoningEffort: 'medium'};
assert.deepEqual(select(true, null, 'local', null, null, catalog, original), {model: 'gpt-6-luna', reasoningEffort: 'low'});
for (const args of [[false,null,'local',null,null,catalog],[true,'existing','local',null,null,catalog],[true,null,'remote',null,null,catalog],[true,null,'local',{model:'other'},null,catalog],[true,null,'local',null,{model:'other'},catalog],[true,null,'local',null,null,{models:[]}],[true,null,'local',null,null,{models:[{...catalog.models[0],hidden:true}]}],[true,null,'local',null,null,{models:[{model:'gpt-6-luna',supportedReasoningEfforts:[]}]}]]) assert.deepEqual(select(...args, original), original);
await assert.rejects(replacements(async () => ({GjiL() {}})), /Unexpected 41015 model picker factory/);
console.log('41015 model picker replacement checks passed');
