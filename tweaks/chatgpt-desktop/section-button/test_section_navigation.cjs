// Offline checks for the injected handler; real keyboard delivery needs the signed app.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const helper = execFileSync('python3', ['-B', '-c', 'import section_navigation;print(section_navigation.HELPER)'], {cwd: __dirname, encoding: 'utf8'});
let handler, observer, countA=0, countB=0, win={},doc={},style={};
class Element { closest() { return null; } }
global.Element = Element;
function fixture(id, callback) {
 const toggle = {open:true, style:{outline:'',outlineOffset:''}, getAttribute:()=>String(toggle.open), click(){toggle.open=!toggle.open}, scrollIntoView(){}, focus(){throw Error("section activation must not steal focus")}};
 const badge={attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}};
 const row={click:callback,querySelector:q=>q==="[data-tweak-section-shortcut] kbd"?badge:null};
 const title={closest:()=>row};
 return {dataset:{tweakSection:id},getClientRects:()=>[1],querySelector:()=>toggle,querySelectorAll:()=>[title],toggle,title,row,badge};
}
const a=fixture('focus',()=>countA++), b=fixture('progress',()=>countB++), sections=[a,b];
const body={attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}};
global.window={addEventListener:(name,fn)=>{if(name==="keydown" && win.keydown){handler=fn}else win[name]=fn}};
global.document={body, head:{appendChild(){}}, createElement:()=>style,querySelectorAll:q=>q==='[data-tweak-section]'?sections:sections.map(section=>section.badge).filter(badge=>badge.attrs['data-tweak-section-number']),addEventListener:(name,cb)=>{if(name==="keydown")handler=cb;else doc[name]=cb}};
global.MutationObserver=class {constructor(cb){observer=cb} observe(target,options){assert.deepEqual(options.attributeFilter,["aria-expanded"])}};
eval(helper+';sectionNavigationInstall();');
assert.ok(style.textContent.includes('[data-tweak-section-shortcut]:has([data-tweak-section-number])'));
assert.ok(style.textContent.includes('flex: none'));
assert.ok(style.textContent.includes('.group:not(:hover, :focus-visible, :has(:focus-visible))'));
assert.ok(!style.textContent.includes('position:absolute'));
assert.ok(style.textContent.includes('body[data-tweak-active-section][data-tweak-control] [data-tweak-stock-shortcut]'));
function key(code, mods={}, target=new Element()) {const e={code,target,defaultPrevented:false,repeat:false,altKey:false,metaKey:false,ctrlKey:false,shiftKey:false,preventDefault(){this.defaultPrevented=true},stopImmediatePropagation(){},...mods};handler(e);return e}
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,false);
assert.equal(key('Digit2',{altKey:true,ctrlKey:true}).defaultPrevented,true);
assert.equal(b.badge.attrs['data-tweak-section-number'],'1'); assert.equal(a.badge.attrs['data-tweak-section-number'],undefined);
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,true);assert.equal(countB,1);assert.equal(countA,0);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true}).defaultPrevented,true);
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,true);assert.equal(countA,1);
assert.equal(a.badge.attrs['data-tweak-section-number'],'1');assert.equal(b.badge.attrs['data-tweak-section-number'],undefined);
// Repeating the active section collapses it, removes numbering, and restores stock Ctrl shortcuts.
assert.equal(key('Digit1',{altKey:true,ctrlKey:true,repeat:true}).defaultPrevented,false);
assert.equal(a.toggle.open,true);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true}).defaultPrevented,true);
assert.equal(a.toggle.open,false);assert.ok(!('data-tweak-active-section' in body.attrs));
assert.equal(a.badge.attrs['data-tweak-section-number'],undefined);
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,false);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true}).defaultPrevented,true);
assert.equal(a.toggle.open,true);assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,true);
// Manually collapsed or removed sections no longer intercept stock Ctrl shortcuts.
a.toggle.click();observer();assert.ok(!('data-tweak-active-section' in body.attrs));
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,false);
key('Digit1',{altKey:true,ctrlKey:true});
sections.shift();observer();assert.ok(!('data-tweak-active-section' in body.attrs));
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,false);
sections.unshift(a);
// Re-rendering an expanded selected section with the same id preserves selection.
key('Digit1',{altKey:true,ctrlKey:true});
const replacement=fixture('focus',()=>countA++);sections[0]=replacement;observer();
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,true);
sections[0]=a;observer();
assert.equal(key('Digit1',{metaKey:true,shiftKey:true}).defaultPrevented,false);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true,key:'¡'}).defaultPrevented,true);
win.keydown({key:'Control',code:'ControlLeft'});assert.ok('data-tweak-control' in body.attrs);
win.keydown({key:'Control',code:'ControlRight'});win.keyup({key:'Control',code:'ControlLeft',ctrlKey:true});assert.ok('data-tweak-control' in body.attrs);
win.keyup({key:'Control',code:'ControlRight',ctrlKey:false});assert.ok(!('data-tweak-control' in body.attrs));
win.keydown({key:'Control',code:'ControlLeft'});win.blur();assert.ok(!('data-tweak-control' in body.attrs));
win.keydown({key:'Control',code:'ControlLeft'});document.hidden=true;doc.visibilitychange();assert.ok(!('data-tweak-control' in body.attrs));document.hidden=false;
win.keydown({key:'Control',code:'ControlLeft',isComposing:true});assert.ok(!('data-tweak-control' in body.attrs));
const input=new Element();input.closest=()=>input;
assert.equal(key('Digit1',{ctrlKey:true},input).defaultPrevented,false);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true},input).defaultPrevented,false);
assert.equal(key('Digit1',{altKey:true}).defaultPrevented,false);
assert.equal(key('Digit1',{ctrlKey:true,isComposing:true}).defaultPrevented,false);
assert.equal(key('Digit1',{altKey:true,ctrlKey:true,keyCode:229}).defaultPrevented,false);
assert.equal(key('Numpad1',{altKey:true,ctrlKey:true}).defaultPrevented,true);
assert.equal(a.toggle.style.outline,'');
assert.equal(key('Digit3',{altKey:true,ctrlKey:true}).defaultPrevented,false);
// Native expansion may commit after unrelated body mutations.
a.toggle.open=false;observer();
const nativeClick=a.toggle.click;a.toggle.click=()=>{};
key('Digit1',{altKey:true,ctrlKey:true});
observer();assert.ok(!('data-tweak-active-section' in body.attrs));
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,false);
a.toggle.open=true;observer();assert.ok('data-tweak-active-section' in body.attrs);
assert.equal(key('Digit1',{ctrlKey:true}).defaultPrevented,true);
a.toggle.click=nativeClick;
// Selecting another section cancels a pending expansion.
a.toggle.open=false;observer();a.toggle.click=()=>{};
key('Digit1',{altKey:true,ctrlKey:true});key('Digit2',{altKey:true,ctrlKey:true});
a.toggle.open=true;observer();assert.equal(b.badge.attrs['data-tweak-section-number'],'1');
a.toggle.click=nativeClick;
console.log('Section navigation and scoped numbering checks passed.');
