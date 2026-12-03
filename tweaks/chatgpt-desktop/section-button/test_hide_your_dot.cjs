const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const rules = JSON.parse(execFileSync('python3',['-B','-c','import json, hide_your_dot;print(json.dumps(hide_your_dot.changes()))'],{cwd:__dirname,encoding:'utf8'}));
const changes = rules['webview/assets/async/14459.e3d526c839.js'];
assert(changes[2].after.includes('e.item.id==="builtin:orbit"'));
assert(changes[2].after.includes('e.item.id.startsWith("builtin:orbit:")'));
assert(changes[0].after.includes('window.addEventListener("keyup",up,!0)'));
assert(changes[0].after.includes('window.addEventListener("blur",blur)'));
assert(changes[0].after.includes('document.addEventListener("visibilitychange",visibility)'));
assert(changes[0].after.includes('setTimeout(()=>setVisible(!0),500)'));
assert(changes[0].after.includes('(0,a.jsx)(S.x,{keysLabel:"⌘."})'));
assert(changes[1].after.includes('(0,a.jsx)(dotNewChatHint,{})'));
const after = changes[3].after;
const start = after.indexOf('()=>{let handler=');
const end = after.indexOf('},[K])', start)+1;
let listener, calls=0, removed=false;
class Element { closest() { return false; } }
const window = {addEventListener(type,fn,capture){assert.equal(type,'keydown');assert.equal(capture,true);listener=fn},removeEventListener(type,fn,capture){assert.equal(fn,listener);removed=true}};
const K=()=>calls++;
const cleanup=eval('('+after.slice(start,end)+')')();
function event(overrides={}) {return {isComposing:false,keyCode:0,repeat:false,metaKey:true,ctrlKey:false,altKey:false,shiftKey:false,code:'Period',target:new Element(),preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...overrides}}
const e=event();listener(e);assert.equal(calls,1);assert(e.prevented&&e.stopped);
for(const x of [{isComposing:true},{keyCode:229},{repeat:true},{metaKey:false},{shiftKey:true},{code:'KeyN'},{target:{}}]) {listener(event(x));}
assert.equal(calls,2); // Non-Element target remains eligible.
const modal=new Element();modal.closest=()=>true;listener(event({target:modal}));assert.equal(calls,2);
cleanup();assert(removed);
console.log('Hide-dot destination and New chat shortcut checks passed.');
