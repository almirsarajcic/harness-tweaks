import assert from 'node:assert/strict';
import {resolveChunk} from './chunk-name.mjs';
assert.equal(resolveChunk(['123.new.js'],'123.old.js'),'123.new.js');
assert.throws(()=>resolveChunk(['123.a.js','123.b.js'],'123.old.js'));
assert.throws(()=>resolveChunk(['456.a.js'],'123.old.js'));
console.log('Renamed, ambiguous and missing chunk checks passed');
