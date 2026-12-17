import assert from 'node:assert/strict';
export function resolveChunk(names,name){
 const matches=names.filter(entry=>entry.startsWith(name.split('.')[0]+'.')&&entry.endsWith('.js'));
 assert.equal(matches.length,1,`Expected one chunk for ${name}`);
 return matches[0];
}
