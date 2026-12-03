// Exercise the shipped section builder and candidate dropdown with disposable state.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const source = process.argv[2];
if (!source) throw Error('Pass a build 28661 fixture archive or directory of extracted async chunks');
const chunkName = '588201.00897288bb.js';
const extract = `
import sys
import build
sys.path.insert(0, str(build.DEFAULT_TOOLS))
from repack_asar import read_index, walk_entries

with open(sys.argv[1], 'rb') as archive:
    index, data_start, _ = read_index(archive)
    entry = dict(walk_entries(index))['webview/assets/async/' + sys.argv[2]]
    archive.seek(data_start + int(entry['offset']))
    sys.stdout.buffer.write(archive.read(entry['size']))
`;
const chunk = fs.statSync(source).isDirectory()
  ? fs.readFileSync(path.join(source, chunkName), 'utf8')
  : execFileSync('python3', ['-B', '-c', extract, path.resolve(source), chunkName], {
      cwd: __dirname,
      encoding: 'utf8',
    });
const start = chunk.indexOf('function y(e,t,{isPinned:n,onUnpin:r,sections:s,threadHostId:l})');
const end = chunk.indexOf('},gbnW(',start);
assert(start >= 0 && end > start);
let moves = [], removes = [];
const ctx = {j:{DW:'enabled'},w:{QV:'sections'},a:{zR:x=>x},i:{efV:'new'},o:{WZ:(s,k)=>removes.push(k),X6:(s,id,k,opts)=>moves.push({id,k,opts})},k:()=>{}};
vm.createContext(ctx);
const build = vm.runInContext('('+chunk.slice(start,end)+')',ctx);
const sections = [{id:'focus',name:'Focus',itemKeys:['codex:thread:one']},{id:'parked',name:'Parked',itemKeys:[]}];
const scope = {get:k=>k==='enabled'?true:sections};
let menu=build(scope,'codex:thread:one',{isPinned:false,threadHostId:'local'})[0];
assert.equal(menu.id,'move-to-custom-section');
assert.equal(menu.submenu[0].checked,true);
menu.submenu[0].onSelect(); assert.deepEqual(removes,['codex:thread:one']);
menu.submenu[1].onSelect(); assert.equal(moves[0].id,'parked');assert.equal(moves[0].k,'codex:thread:one');assert.equal(moves[0].opts.threadHostId,'local');
assert.equal(menu.submenu.at(-1).id,'new-custom-section');
assert.equal(build({get:()=>false},'x',{}) .length,0);
// The replacement forwards the selected submenu unchanged, rather than rebuilding it.
const script=fs.readFileSync(path.join(__dirname,'build.py'),'utf8');
assert(script.includes('?.find(e=>e.id===\"move-to-custom-section\")?.submenu??[]'));
assert(script.includes('pinAction:nT?{section:()=>nj("context-menu"),copy:()=>(0,E.hx)(r,tL,(0,eu.p)(tk,tL,r))}:void 0'));
assert(script.includes('pinAction:eW&&!eu?{section:e6,copy:()=>R?.id&&copyChatDeepLink(`https://chatgpt.com/c/${encodeURIComponent(R.id)}`)}:void 0'));
assert(!script.includes('sidebarThreadLocationId?.startsWith("custom:")'));
assert(script.includes('copyRowButton(C.copy),sectionButton(C.section)'));
console.log('Passed: current-section removal, move, host identity, new section, feature guard, and submenu wiring.');

// Ordering moves the original menu entries, retaining their callbacks and submenus.
const helper = script.match(/helper='([^']+)'/)[1];
const reorder = vm.runInNewContext('('+helper.slice(helper.indexOf('function orderRowMenu'),helper.indexOf('function copyRowButton'))+')');
const fork={id:'fork',submenu:[{id:'native-fork'}]}, move={id:'move-to-project',submenu:[{id:'native-project'}]}, other={id:'rename'};
const ordered=reorder([other,{id:'old-separator',type:'separator'},move,fork]);
assert.equal(ordered[0],fork); assert.equal(ordered[1],move); assert.equal(ordered[2].type,'separator'); assert.equal(ordered[3],other);
assert.equal(ordered.filter(x=>x===fork).length,1); assert.equal(ordered.filter(x=>x===move).length,1);
console.log('Passed: native priority items retain identity, callbacks and submenus.');

const localProject={id:'move-thread-to-project',submenu:[{id:'destination'}]};
const localOrdered=reorder([other,localProject,fork]);
assert.equal(localOrdered[0],fork); assert.equal(localOrdered[1],localProject);
