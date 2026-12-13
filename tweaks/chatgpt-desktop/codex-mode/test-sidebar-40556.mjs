import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {replacements,transform} from './sidebar-40556.mjs';

const archive=await readFile(process.argv[2]);
const entries=JSON.parse(archive.subarray(16,16+archive.readUInt32LE(12))).files.webview.files.assets.files.async.files;
const start=8+archive.readUInt32LE(4);
const load=async name=>{const item=entries[name];assert(item,name);const bytes=archive.subarray(start+Number(item.offset),start+Number(item.offset)+item.size);return (await import('data:text/javascript;base64,'+bytes.toString('base64'))).__webpack_modules__};
const modules=await load('925098.04bcbc9e79.js');
const extra=await replacements(load);
assert.match(extra.US4D,/function f9\(\)\{let e,t,n,a=\(0,d\.c\)\(5\),r=\(0,O\.gh\)\(D\.u\),sidebarNew=\(0,cZ\.p8\)\(\);/);
assert.equal((extra.US4D.match(/function f9\(\)/g)??[]).length,1);
assert.match(extra.US4D,/a\[1\]!==sidebarNew\?\(t=\(\)=>sidebarNew\(\{selectChat:!0\}\)/);
for(const source of Object.values(extra))new Function('return ('+source+')');
new Function('return ('+transform(String(modules.xefq))+')');
console.log('Build 40556 sidebar factories and shortcut binding verified');
