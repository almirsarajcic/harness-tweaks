const assert = require('node:assert/strict');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const code = execFileSync('python3',['-B','-c','import base_chat_actions;print(base_chat_actions.HELPER)'],{cwd:__dirname,encoding:'utf8'});
const functions = code.slice(0, code.indexOf('function BaseForkButton'));
const {isBaseTitle,baseForkOptions,baseForkRun} = vm.runInNewContext(`(()=>{${functions};return {isBaseTitle,baseForkOptions,baseForkRun}})()`);
for(const title of ['Base · Sidebar fixture · v1','Base: draft','base:work',' Base · x ']) assert.equal(isBaseTitle(title),true,title);
for(const title of ['Feature Base · test','Database: sample','Base · ','Base:', 'Baseball: example','Base · Project · v1 (2)','Base · Project · v1 (10)','',null,{}]) assert.equal(isBaseTitle(title),false,String(title));
let chosen = [];
const local={id:'fork-into-local',onSelect:()=>chosen.push('local')}, worktree={id:'fork-into-worktree',onSelect:()=>chosen.push('worktree')};
let options=baseForkOptions([{id:'fork',submenu:[local,{id:'separator',type:'separator'},worktree,{id:'new-chat-in-worktree',onSelect(){throw Error('unexpected')} }]}]);
assert.deepEqual(Array.from(options,x=>x.id),['fork-into-local','fork-into-worktree']);assert.equal(options[0],local);assert.equal(options[1],worktree);assert.deepEqual(chosen,[]);options[0].onSelect();assert.deepEqual(chosen,['local']);
assert.equal(baseForkOptions([{id:'fork',enabled:false,submenu:[local]}]).length,0);
assert.equal(baseForkOptions([{id:'fork',submenu:[{...local,enabled:false}]}]).length,0);
assert.equal(baseForkOptions([{id:'fork',submenu:[{id:'fork-into-local'}]}]).length,0);
assert.equal(baseForkOptions([]).length,0);
console.log('Base title boundaries and native fork choices passed.');

const groupCode=code.slice(code.indexOf('function baseProjectGroup'),code.indexOf('function BaseRefreshButton'));
const baseProjectGroup=vm.runInNewContext('('+groupCode+')');
const group={projectKind:'local',projectId:'p',label:'P',path:'/tmp/p'}, bad={projectKind:'local',projectId:'p',isCodexWorktree:true};
assert.equal(baseProjectGroup({projectKind:'local',projectId:'p'},[group],'local','local'),group);
assert.equal(baseProjectGroup({projectKind:'remote',projectId:'p'},[group],'local','local'),null);
assert.equal(baseProjectGroup({projectKind:'local',projectOrigin:'chatgpt',projectId:'p'},[group],'local','local'),null);
assert.equal(baseProjectGroup({projectKind:'local',projectOrigin:null,projectId:'p'},[group],'local','local'),group);
assert.equal(baseProjectGroup({projectKind:'local',projectId:'p'},[group],'remote','local'),null);
assert.equal(baseProjectGroup({projectKind:'local',projectId:'p'},[bad],'local','local'),null);
assert.equal(baseProjectGroup(null,[group],'local','local'),null);
assert.equal(baseProjectGroup({projectKind:'local',projectId:'q'},[group],'local','local'),null);
console.log('Refresh uses only an exact native local project assignment and group.');

(async()=>{chosen.length=0;await baseForkRun(async()=>[{id:'fork',submenu:[local]}],'fork-into-local');assert.deepEqual(chosen,['local']);chosen.length=0;await baseForkRun(async()=>[{id:'fork',submenu:[local,worktree]}],'fork-into-local');assert.deepEqual(chosen,[]);await baseForkRun(async()=>[{id:'fork',submenu:[worktree]}],'fork-into-local');assert.deepEqual(chosen,[]);console.log('Single fork action rechecks availability and ambiguity.');})().catch(e=>{console.error(e);process.exitCode=1});

// The stock action rail's box is fixed at 52px; its buttons overflow left.
// Exercise its observer with actual child geometry and a later added action.
{
 let resize, mutation, effect, stylesheet, css = '', children = [{left:196},{left:222},{left:248},{left:274}];
 const row={style:{setProperty:(k,v)=>{css=v},removeProperty:()=>{css=''}}};
 const rail={children,closest:()=>row,getBoundingClientRect:()=>({left:248,right:300})};
 for(const child of children) child.getBoundingClientRect=()=>({left:child.left});
 class Resize {constructor(cb){resize=cb} observe(){} disconnect(){}}
 class Mutation {constructor(cb){mutation=cb} observe(){} disconnect(){}}
 const doc={getElementById:()=>null,createElement:()=>({}),head:{appendChild(style){stylesheet=style.textContent}}};
 const context={d:{useRef:()=>({current:rail}),useLayoutEffect:fn=>{effect=fn}},a:{jsx:(_tag,props)=>props},S:{q:()=>null},document:doc,ResizeObserver:Resize,MutationObserver:Mutation};
 const component=vm.runInNewContext('('+code.slice(0,code.indexOf('function isBaseTitle'))+')',context);
 const props=component({isVisible:true}); const cleanup=effect(); assert.equal(css,'104px');
 assert.equal(props['data-sidebar-action-rail'],'');
 assert.equal(props['data-sidebar-actions-visible'],true);
 assert(stylesheet.includes(':has([data-sidebar-action-rail] [data-state="open"])) [data-sidebar-action-spacer]'));
 const extra={left:170,getBoundingClientRect:()=>({left:170})};children.unshift(extra);mutation();assert.equal(css,'130px');
 children.shift();resize();assert.equal(css,'104px');cleanup();assert.equal(css,'');
 console.log('Action reservation follows rendered controls, including a later refresh control.');
}
