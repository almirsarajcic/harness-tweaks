const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
function testSectionBuilder(src) {
const start=src.indexOf('function A(e,t,{isPinned:n,onUnpin:o,sections:s,threadHostId:d})');
const end=src.indexOf('}),xthX:',start);assert(start>=0&&end>start);
const removed=[],moved=[];
const context={y:{DW:'enabled'},C:{QV:'sections'},M:{bO:()=>null},a:{H:()=>null},l:{WZ:(scope,key)=>removed.push(key),X6:(scope,id,key,opts)=>moved.push({id,key,opts})},i:{zR:x=>x},r:{gYX:'section',EjW:'remove',xFs:'new'},k:()=>{}};
vm.createContext(context);const build=vm.runInContext('('+src.slice(start,end)+')',context);
const sections=[{id:'focus',name:'Focus',itemKeys:['codex:thread:one']},{id:'parked',name:'Parked',itemKeys:[]}],scope={get:k=>k==='enabled'?true:sections};
const menu=build(scope,'codex:thread:one',{isPinned:false,threadHostId:'local'})[0];assert.equal(menu.submenu[0].checked,true);menu.submenu[0].onSelect();assert.deepEqual(removed,['codex:thread:one']);menu.submenu[1].onSelect();assert.equal(moved[0].id,'parked');assert.equal(moved[0].key,'codex:thread:one');assert.equal(moved[0].opts.threadHostId,'local');assert.equal(menu.submenu.at(-1).id,'new-custom-section');assert.equal(build({get:()=>false},'x',{}).length,0);
const patch=fs.readFileSync(path.join(__dirname,'build_30866.py'),'utf8');assert(patch.includes('?.find(e=>e.id===\"move-to-custom-section\")?.submenu??[]'));assert(patch.includes('native.NativeContextMenu'));assert(patch.includes('pinAction:nH?{section:'));assert(patch.includes('pinAction:e7?{section:'));
console.log('Passed native section builder removal, move and host identity, New section, feature guard and menu wiring.');
return {build, context, scope};
}

// Extract and execute the compiled helper from the actual built candidate.
async function testCandidate(candidate, manualShortRecents) {
  if (!candidate || candidate.startsWith('--')) throw Error('Pass a built 30866 app as the first argument');
  const {execFileSync}=require('node:child_process');
  const py=`
import hashlib
import json
import struct
import sys
from pathlib import Path
archive = Path(sys.argv[1]) / 'Contents/Resources/app.asar'
with archive.open('rb') as stream:
    tag_size, header_size, payload_size, json_size = struct.unpack('<4I', stream.read(16))
    if tag_size != 4 or payload_size + 4 != header_size or json_size > payload_size - 4:
        raise ValueError('Unexpected ASAR header')
    index = json.loads(stream.read(json_size))
    def read_chunk(name):
        entry = index
        for part in ('webview', 'assets', 'async', name):
            entry = entry['files'][part]
        stream.seek(8 + header_size + int(entry['offset']))
        data = stream.read(entry['size'])
        if hashlib.sha256(data).hexdigest() != entry['integrity']['hash']:
            raise ValueError(f'Archive entry integrity check failed for {name}')
        return data.decode()
    menu = read_chunk('948973.ab8f9e03bc.js')
    source = read_chunk('364303.2eba5f3e06.js')
    chat = read_chunk('163341.a0e14d03d9.js')
    rail = read_chunk('258190.91fc584201.js')
helper_start = source.index('function sectionButton(')
row_start = source.index('function eH(e){', helper_start)
row_end = source.index('function eV(e){', row_start)
local_anchor = source.index('getMenuItems:nH?()=>nO("context-menu")')
local_start = source.rindex('tu=e=>{', 0, local_anchor)
local_end = source.index('},tC[170]=', local_anchor) + 1
chat_anchor = chat.index('getMenuItems:e7?tc:')
chat_start = chat.rindex('e=>{let{archive:t,nativeTooltipPopover:n,onMenuOpenChange:a}=e;', 0, chat_anchor)
chat_end = chat.index('}:void 0,V[122]=', chat_anchor) + 1
more_start = source.rindex('function ek(e){', 0, helper_start)
more_end = source.index('var eM=n(', more_start)
rail_start = rail.index('gBBY(e,t,n){')
rail_end = rail.index(',HMTR(e,t,n){', rail_start)
paging_start = chat.index('maxItems:10,paginationMode:', chat.index('keepEmptyStateWhilePaging:!es')) + len('maxItems:10,paginationMode:')
paging_end = chat.index(',onOrderChange:es', paging_start)
print(json.dumps([menu, source[helper_start:row_start], source[row_start:row_end],
                  source[local_start+3:local_end], chat[chat_start:chat_end],
                  source[more_start:more_end], rail[rail_start:rail_end], chat[paging_start:paging_end]]))`;
  const [menuSource, helper, row, localRender, chatRender, more, rail, paging] = JSON.parse(
    execFileSync('python3', ['-B', '-c', py, candidate], {encoding: 'utf8', maxBuffer: 8 * 1024 * 1024}),
  );
  const { build, context, scope } = testSectionBuilder(menuSource);
  const jsx = (type, props) => ({type, props});
  const mock = {
    a: {jsx, jsxs: jsx, Fragment: 'fragment'},
    ew: {$: 'button'}, w: {gYX: 'section-glyph', l0Y: 'ellipsis-glyph', W7X:'pinned', P0k: 'pin', kaj: 'archive'},
    ea: {Y2: {NativeContextMenu: 'native', NativeTooltip: 'native-tooltip'}}, x: {t: 'fallback'},
    r: {c: count => Array(count).fill(Symbol('uninitialized'))},
    c: {A: () => ({formatMessage: message => message})},
    d: {useState: () => [null, () => {}], useRef: current => ({current})},
    D: {tD: {moreActions: 'More actions', archiveThread: 'Archive chat'}},
    ek: 'more-actions', eC: 'Loading', T: {q: 'row-actions'}, M: {S: 'row-actions-class'},
  };
  vm.createContext(mock);
  const { sectionButton, rowActions } = vm.runInContext(`${helper}\n${row}\n({ sectionButton, rowActions: eH })`, mock);
  const submenu=[{id:'focus',checked:true,onSelect:()=>{}},{id:'parked'}],source=[{id:'other'},{id:'move-to-custom-section',submenu},{id:'archive-thread',onSelect:()=>{}}];
  for (const [nativeOverlays,expected] of [[true,'native'],[false,'fallback']]) {
    const wrapper=sectionButton(async()=>source,nativeOverlays),menu=wrapper.props.children;
    assert.equal(menu.type,expected);assert.strictEqual(await menu.props.getItems(),submenu);
    const button=nativeOverlays?menu.props.trigger({'data-test':'native'}):menu.props.children;
    assert.equal(button.props['aria-label'],'Section');assert.equal(button.props.children.type,'section-glyph');
    for (const eventName of ['onPointerDown','onClick','onKeyDown']) {let stopped=false;wrapper.props[eventName]({stopPropagation:()=>{stopped=true}});assert(stopped);}
  }
  const getMenuItems = async () => source;
  const customRow = rowActions({archive:()=>{}, retainArchiveAction:true, getMenuItems, pinAction: {section: getMenuItems}, nativeOverlays: true});
  assert.equal(customRow.props.actions.length, 0);
  assert.equal(customRow.props.leadingAction.props.children.type, 'native');
  assert.equal(customRow.props.trailingAction.props.children[0].type, 'more-actions');
  assert.strictEqual(customRow.props.trailingAction.props.children[0].props.getItems, getMenuItems);
  assert.strictEqual(await customRow.props.leadingAction.props.children.props.getItems(), submenu);

  // Run the app's action strip and ellipsis trigger on the compiled custom row.
  const railImports = {
    ABep: mock.a, QosV: mock.r, on57: {A: (...classes) => classes.filter(Boolean).join(' ')},
  };
  const resolveRailImport = name => railImports[name];
  resolveRailImport.d = (exports, named, getters) => Object.assign(exports, getters);
  const railExports = {};
  vm.runInContext(`({${rail}}).gBBY`, mock)(null, railExports, resolveRailImport);
  const strip = railExports.q(customRow.props);
  assert.match(strip.props.className, /group-hover:opacity-100/);
  assert.strictEqual(strip.props.children[0], customRow.props.leadingAction);
  assert.equal(strip.props.children[1].length, 0);
  assert.strictEqual(strip.props.children[2], customRow.props.trailingAction);
  const ellipsis = vm.runInContext(`(() => { ${more} return ek; })()`, mock);
  const trigger = ellipsis({...strip.props.children[2].props.children[0].props, nativeOverlays: false});
  assert.equal(trigger.props.children.props.children.props.children.type, 'ellipsis-glyph');
  assert.strictEqual(await trigger.props.children.props.getItems(), source);
  const nativeTrigger = ellipsis(strip.props.children[2].props.children[0].props).props.children;
  const tooltip = nativeTrigger.props.trigger({style: {anchorName: '--menu'}, 'aria-expanded': false});
  assert.equal(tooltip.props.children({style: {}}).props.children.type, 'ellipsis-glyph');
  assert.strictEqual(await nativeTrigger.props.getItems(), source);

  const ordinaryRow = rowActions({archive:()=>{},retainArchiveAction:true,getMenuItems, pinAction: {ariaLabel: 'Pin chat', onClick() {}}});
  assert.equal(ordinaryRow.props.actions[0].id, 'thread-pin-action');assert.equal(ordinaryRow.props.actions[1].id, 'thread-primary-action');
  assert.equal(ordinaryRow.props.leadingAction, null);
  assert.equal(ordinaryRow.props.trailingAction.props.children[0].type, 'more-actions');
  // Keep the callback and menu provider stable, as they can be across renders.
  const makeCache = mock.r.c;
  const intl = mock.c.A();
  mock.c.A = () => intl;
  const archive = () => {};
  const sectionAction = {section: getMenuItems};
  const pinAction = {ariaLabel: 'Pin chat', onClick() {}};
  const hasInlineArchive = action => rowActions({
    archive, retainArchiveAction: true, getMenuItems, pinAction: action,
  }).props.actions.some(item => item.id === 'thread-primary-action');
  const archiveTransitions = [[pinAction, sectionAction], [sectionAction, pinAction]].map(actions => {
    const cache = [];
    mock.r.c = () => cache;
    return actions.map(hasInlineArchive);
  });
  mock.r.c = makeCache;
  assert.deepEqual(archiveTransitions, [[true, false], [false, true]], 'Inline Archive must follow Section eligibility on the same row');
  console.log('Passed inline Archive transitions on the same row with a persistent render cache.');

  // Exercise both actual row closures with getMenuItems originally omitted.
  const calls=[]; Object.assign(mock,{eH:'shared-row',nM:false,t9:false,nR:()=>{},nq:false,tX:false,nE:()=>{},nW:true,nH:true,e3:{navigationState:{sidebarThreadLocationId:'custom:focus'}},nO:kind=>{calls.push(kind);return source},tz:false,tq:{formatMessage:x=>x},tk:false,$:{a5:'Pin'},ef:{L:()=>{}},tU:{},tF:'local',o:'thread'});
  const local=vm.runInContext('('+localRender+')',mock)({archive:()=>{},onMenuOpenChange:()=>{}});
  assert.equal((await local.props.getMenuItems()).find(item=>item.id==='archive-thread').id,'archive-thread');assert.equal(calls.pop(),'context-menu');
  assert.deepEqual(await local.props.pinAction.section(),source);assert.equal(calls.pop(),'context-menu');
  for (const location of ['threads','pinned','project:alpha']) {mock.e3.navigationState.sidebarThreadLocationId=location;const row=vm.runInContext('('+localRender+')',mock)({archive:()=>{},onMenuOpenChange:()=>{}});assert.equal((await row.props.getMenuItems()).find(item=>item.id==='archive-thread').id,'archive-thread');assert.equal(calls.pop(),'context-menu');assert(row.props.pinAction.section);} mock.nH=false;const localHidden=vm.runInContext('('+localRender+')',mock)({archive:()=>{}});assert.equal(localHidden.props.pinAction,undefined);assert.equal(localHidden.props.getMenuItems,undefined);
  const chatMenu=()=>source;Object.assign(mock,{cd:'chat-row',eh:'one',q:'one',ez:{rK:()=>null},Z:{},e$:false,eS:false,tc:chatMenu,eN:false,sx:{xE:()=>{}},ew:{},e7:true,ed:{sidebarThreadLocationId:'custom:focus'},eB:{formatMessage:x=>x},e8:'Pin',eQ:false,ts:()=>{},to:()=>{}});
  mock.r.jsx=jsx;const chatRow=vm.runInContext('('+chatRender+')',mock)({archive:()=>{},onMenuOpenChange:()=>{}});
  assert.strictEqual(chatRow.props.getMenuItems,chatMenu);assert.equal(chatRow.props.getMenuItems().find(item=>item.id==='archive-thread').id,'archive-thread');assert.strictEqual(chatRow.props.pinAction.section,chatMenu);
  for (const location of ['chats','pinned','chatgpt:project:alpha']) {mock.ed.sidebarThreadLocationId=location;const row=vm.runInContext('('+chatRender+')',mock)({archive:()=>{}});assert.strictEqual(row.props.getMenuItems,chatMenu);assert.strictEqual(row.props.pinAction.section,chatMenu);} mock.e7=false;const chatHidden=vm.runInContext('('+chatRender+')',mock)({archive:()=>{}});assert.equal(chatHidden.props.pinAction,undefined);assert.equal(chatHidden.props.getMenuItems,undefined);
  console.log('Passed compiled local and ChatGPT row closures with originally omitted menu: full context menu is supplied.');
  console.log('Passed compiled row: eligible custom, recent, pinned and project chats expose Section and More; hidden actions stay hidden.');
  const pinEvents=[];context.l.X6=async(scope,id,key,opts)=>{pinEvents.push('move-start');await opts.beforeMove();pinEvents.push('move-finish')};
  const pinnedMenu=build(scope,'codex:thread:pinned',{isPinned:true,onUnpin:async key=>{pinEvents.push('unpin:'+key);return true},threadHostId:'local'})[0];pinnedMenu.submenu[1].onSelect();await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(pinEvents,['move-start','unpin:codex:thread:pinned','move-finish']);
  console.log('Passed native pinned-chat move: existing unpin-before-move callback is retained.');
  console.log('Passed compiled hover controls: Section and the native and fallback ellipsis are in order, with Archive inside the menu.');

  const paginationMode = vm.runInNewContext(`(eR, es, tH, nE, t4) => (${paging})`);
  const mode = (rowCount, archived = false, unread = false) => paginationMode(
    archived, unread, {chatKeys: Array(rowCount)}, rowCount === 0, ['chats'],
  );
  assert.equal(mode(0), 'infiniteScroll');
  assert.equal(mode(1), manualShortRecents ? 'button' : 'infiniteScroll');
  assert.equal(mode(9), manualShortRecents ? 'button' : 'infiniteScroll');
  assert.equal(mode(10), 'infiniteScroll');
  assert.equal(mode(1, true), 'infiniteScroll');
  assert.equal(mode(1, false, true), 'infiniteScroll');
  if (manualShortRecents) console.log('Passed compiled paging policy: short, populated Recents use Show more; other list modes are unchanged.');
}
testCandidate(process.argv[2], process.argv.includes('--manual-short-recents')).catch(e=>{console.error(e);process.exitCode=1});
