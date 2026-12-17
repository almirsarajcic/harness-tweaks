import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {replacements} from './rows-42895.mjs';

const archive=await readFile(process.argv[2]);
const entries=JSON.parse(archive.subarray(16,16+archive.readUInt32LE(12))).files.webview.files.assets.files.async.files;
const start=8+archive.readUInt32LE(4);
const result=await replacements(async name=>{const item=entries[name];assert(item,name);const bytes=archive.subarray(start+Number(item.offset),start+Number(item.offset)+item.size);return (await import('data:text/javascript;base64,'+bytes.toString('base64'))).__webpack_modules__});
assert.deepEqual(Object.keys(result),['CwF3','eQ5p','qoE4','cSic']);
const source=result.qoE4;
assert.match(source,/getItems:x,onOpenChange:C,icon:tweakIcon/);
assert.match(source,/tR\[219\]!==n1\|\|tR\[280\]!==t\$\|\|tR\[281\]!==es\?\(tC=/);
const helpers=source.slice(source.indexOf('function tweakOrder('),source.indexOf('function tweakMap('));
const {order,base,choices}=vm.runInNewContext(helpers+';({order:tweakOrder,base:tweakBase,choices:tweakChoices})');
const fork={id:'fork',submenu:[{id:'fork-into-local',onSelect(){}}]}, project={id:'move-thread-to-project'}, other={id:'rename'};
assert.deepEqual(Array.from(order([other,project,fork]),x=>x.id),['fork','move-thread-to-project','tweak-row-separator','rename']);
assert.deepEqual(Array.from(order([{id:'copy-selected-deep-links'},{id:'move-to-custom-section'}]),x=>x.id),['copy-selected-deep-links','move-to-custom-section']);
assert(base('Base · Planning'));assert(!base('Base · Planning (2)'));assert(!base('Other'));
assert.equal(choices([fork]).length,1);assert.equal(choices([{...fork,enabled:false}]).length,0);
const mapSource=source.slice(source.indexOf('function tweakMap('),source.indexOf('function tweakRows('));
const map=vm.runInNewContext(mapSource+';tweakMap');
const pending=Promise.resolve();
const native={updates:[pending],read:()=>[{id:'move-to-custom-section',submenu:[{id:'target'}]}]};
const mapped=map(()=>native,items=>items.find(item=>item.id==='move-to-custom-section').submenu)();
assert.equal(mapped.updates[0],pending);assert.equal(mapped.read()[0].id,'target');
assert(result.cSic.includes('aH=ac||t9?.["data-tweak-row-actions"]==="true"?null:tM??null'));
const selection=result.CwF3;
assert(selection.includes('t.preventDefault();t.stopPropagation();tweakToggleSelection(e,s.key);return'));
assert(selection.includes('"remote"===s.kind'));
assert(result.eQ5p.includes('tweakMulti.hasTweakSelection(e)'));
console.log('Row factories matched and parsed; ordering, base eligibility, fork choices and selection hooks verified.');
const selectionHelpers=selection.slice(selection.indexOf('const tweakSelections='),selection.indexOf('let k=r.E('));
const eventListeners=[];
const selectedAtom={};
const scope={value:new Set(),get(atom){assert.equal(atom,selectedAtom);return this.value}};
const {toggle,has,clear}=vm.runInNewContext(selectionHelpers+';({toggle:tweakToggleSelection,has:tweakHasSelection,clear:tweakClearSelection})',{
  g:{G:selectedAtom,i(scope,keys){scope.value=keys}},AbortController,Set,WeakMap,WeakSet,
  document:{addEventListener(type,handler){eventListeners.push({type,handler})}},Element:class {}
});
toggle(scope,'a');assert(has(scope));assert.deepEqual([...scope.value],['a']);
toggle(scope,'b');assert.deepEqual([...scope.value],['a','b']);
toggle(scope,'a');assert.deepEqual([...scope.value],['b']);
clear(scope);assert(!has(scope));assert.equal(scope.value.size,0);
console.log('Command selection toggle and clear behavior verified.');
const menu=result.eQ5p;
const batchHelpers=menu.slice(menu.indexOf('function tweakBatch('),menu.indexOf('let v=new Set('));
let copied, moved=0, cleared=0;
const threads=new Map([['a',{kind:'local',conversationId:'local/a',hostId:'local'}],['b',{kind:'local',conversationId:'local/b',hostId:'local'}],['remote',{kind:'remote',conversationId:'remote'}]]);
const batch=vm.runInNewContext(batchHelpers+';tweakBatch',{
  c:{h:'thread'},d:{q:'pinned'},i:{f:'local'},l:{R:()=>[{id:'move-to-custom-section',submenu:[{id:'move-to-custom-section:target',onSelect(){moved++}}]}]},s:{h:key=>key},m:{b:key=>key},g:{a:()=>null},
  tweakIcons:{U0:null},tweakClipboard:{appServices:{clipboard:{writeText(text){copied=text}}}},tweakAccess:{p:()=>null},tweakLink:{C:()=>{throw Error('unexpected remote link')}},tweakMulti:{clearTweakSelection(){cleared++}},Set
});
const batchScope={get(atom,key){return atom==='thread'?threads.get(key):new Set()}};
const nativeItems=[{id:'move-to-custom-section'}];
assert.equal(batch({scope:batchScope,items:nativeItems,keys:['a','remote']}).length,0);
const batchItems=batch({scope:batchScope,items:nativeItems,keys:['a','b']});
batchItems[0].onSelect();assert.equal(copied,'codex://threads/local/a\ncodex://threads/local/b');
batchItems[1].submenu[0].onSelect();assert.equal(moved,1);assert.equal(cleared,1);
console.log('Batch eligibility, ordered deep links and move cleanup verified.');

assert(source.includes('icon(S.b)'));
assert(source.includes('icon(S.U0)'));
assert(source.includes('icon(S.Ix)'));
assert(source.includes('onPointerDownCapture:tweakDirect'));
console.log('Native row icons and guarded menu triggers verified.');
