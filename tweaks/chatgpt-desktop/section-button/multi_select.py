"""Restrict the stock Local Work multi-selection menu to section operations.

This is a build-28661 renderer replacement, not a write to the app bundle.
The section menu remains owned by the app: each move or removal uses its
native section callback.  Selection itself is supplied by the native sidebar.
"""

ROW = 'webview/assets/async/364303.020d70cb36.js'


def _local_menu_changes():
    section = '''case"move-to-custom-section":{let t=e.get(d.XM);return(0,l.Rc)(e,g.map(s.h8),{isPinned:!0,onUnpin:async n=>{let a=g.find(e=>(0,s.h8)(e)===n);if(null==a)return!1;let o=e.get(u.hQ,a),r=(0,v.a)(o);return!(null==r?o?.kind==="local"&&o.pendingWorktree?.isPinned===!0:t.includes(r))||await c("unpin-thread",a)!==!1}}).map(e=>(0,h.dk)(void 0,e))}'''
    replacement = '''case"move-to-custom-section":{let t=e.get(d.XM),n={isPinned:!0,onUnpin:async n=>{let a=g.find(e=>(0,s.h8)(e)===n);if(null==a)return!1;let o=e.get(u.hQ,a),r=(0,v.a)(o);return!(null==r?o?.kind==="local"&&o.pendingWorktree?.isPinned===!0:t.includes(r))||await c("unpin-thread",a)!==!1}},a=(0,l.Rc)(e,g.map(s.h8),n);return a.map(t=>{let a=(t.submenu??[]).filter(e=>e.id.startsWith("move-to-custom-section:"));return(0,h.dk)(void 0,{...t,submenu:[...a,{id:"clear-selected-sections",message:{id:"sidebar.customSections.clearSelected",defaultMessage:"Clear section",description:"Remove selected chats from their sections"},onSelect:()=>{for(let t of g){let a=(0,l.Rc)(e,(0,s.h8)(t),n)[0]?.submenu?.find(e=>e.checked);a?.onSelect?.()}}}]})})}'''
    old_tail = '''}),x=t.find(e=>"archive-thread"===e.id||"archive-task"===e.id),w=[];null!=x&&w.push({...x,accelerator:void 0,onSelect:()=>n(g)});let k=t.find(e=>"delete-thread"===e.id);if(null!=k){let t=function(e,t){let n=[];for(let l of(0,u.r4)(e.get,t)){if("local"!==l.kind||null==l.conversationId||null==l.hostId)return null;let t={hostId:l.hostId,threadId:l.conversationId};if(!e.get(o.x,t)||(0,r.N)(l.summary?.threadStartKind,l.summary?.threadSource)||"project"===l.workspaceKind&&t.hostId!==i.fI&&"connected"!==e.get(a.y2,t.hostId))return null;n.push(t)}return n.length===t.length?n:null}(e,g);null!=t&&w.push({...k,accelerator:void 0,onSelect:()=>void(0,o.C)(e,t,{returnFocusTo:f})})}return I.length>0&&w.length>0&&I.push({id:"lifecycle-separator",type:"separator"}),[...I,...w]'''
    return {ROW: [
        {'before': 'let m=new Set(["pin-thread","unpin-thread","mark-thread-read","mark-thread-unread","toggle-active-status","move-thread-to-project","move-to-custom-section"])',
         'after': 'let m=new Set(["move-to-custom-section"])'},
        {'before': section, 'after': replacement},
        {'before': old_tail, 'after': '});return I'},
    ]}

# Cross-source selection uses row-local menu factories, rather than guessing at
# internal chat identities or writing section storage. It lives only in the
# renderer window and discards itself on reload.
_registry = r'''window.__sectionMulti28661??=(()=>{
 const selected=new Map();
 const clear=()=>{for(const v of selected.values())for(const el of v.elements){el.style.outline=el.dataset.sectionMultiOutline||"";delete el.dataset.sectionMultiOutline}selected.clear()};
 const factories=new Map();
 const row=(key,getItems,child,jsx,getLink)=>{factories.set(key,{getItems,getLink});return jsx("div",{className:"contents","data-section-multi-key":key,children:child})};
 window.addEventListener("click",e=>{let wrapper=e.target instanceof Element?e.target.closest("[data-section-multi-key]"):null;if(!wrapper||!e.metaKey||e.shiftKey||e.altKey||e.ctrlKey)return;if(e.target.closest("[aria-label=\"Copy deep link\"],[aria-label=\"Section\"],[aria-label=\"Chat actions\"],[role=menu],input"))return;let key=wrapper.dataset.sectionMultiKey,factory=factories.get(key);if(!factory)return;e.preventDefault();e.stopImmediatePropagation();let old=selected.get(key);if(old){for(const el of old.elements){el.style.outline=el.dataset.sectionMultiOutline||"";delete el.dataset.sectionMultiOutline}selected.delete(key)}else{let el=e.target.closest("[data-app-action-sidebar-thread-id]")||wrapper.firstElementChild;if(el){el.dataset.sectionMultiOutline=el.style.outline;el.style.outline="2px solid #888"}selected.set(key,{...factory,elements:el?[el]:[]})}},true);
 const menu=async(key,getItems)=>{if(selected.size<2||!selected.has(key))return getItems();let entries=Array.from(selected.values()),links=entries.map(e=>{try{return e.getLink?.()}catch{return null}}),copy={id:"copy-selected-deep-links",icon:w.ibM,message:{id:"sidebar.copySelectedDeepLinks",defaultMessage:"Copy deep links",description:"Copy a link for each selected chat"},enabled:links.every(e=>typeof e==="string"&&e.length>0),onSelect:()=>{if(links.every(e=>typeof e==="string"&&e.length>0))(0,n("aepO").lW)([...new Set(links)].join("\n"))}},menus=await Promise.all(entries.map(e=>e.getItems())),sections=menus.map(m=>m?.find(i=>i.id==="move-to-custom-section"));if(sections.some(i=>!i?.submenu))return[copy];let first=sections[0],choices=first.submenu.filter(i=>i.id?.startsWith("move-to-custom-section:")).filter(i=>sections.every(s=>s.submenu.some(j=>j.id===i.id)));return [copy,{...first,submenu:[...choices.map(i=>({...i,checked:sections.every(s=>s.submenu.find(j=>j.id===i.id)?.checked),onSelect:async()=>{for(const s of sections){let item=s.submenu.find(j=>j.id===i.id);if(!item.checked)await item.onSelect?.()}clear()}})),{id:"clear-selected-sections",message:{id:"sidebar.customSections.clearSelected",defaultMessage:"Clear section",description:"Remove selected chats from their sections"},onSelect:async()=>{for(const s of sections){let item=s.submenu.find(i=>i.id?.startsWith("move-to-custom-section:")&&i.checked);if(item)await item.onSelect?.()}clear()}}]}]};
 document.addEventListener("keydown",e=>{if(e.key==="Escape")clear()},true);
 document.addEventListener("click",e=>{if(!e.metaKey&&selected.size&&!(e.target instanceof Element&&e.target.closest("[role=menu],[role=menuitem],[role=menuitemcheckbox]")))clear()},true);
 return {row,menu,active:()=>selected.size>1};
})();'''

def changes():
    result = _local_menu_changes()
    result[ROW].extend([
        {'before': 'var ea=n("eQ5p"),eo=n("WRqP")',
         'after': 'var sectionMultiNativeLink=n("Bc5r").Ch,ea=n("eQ5p"),eo=n("WRqP")'},
        {'before': 'selectedThreadKeys:(0,ec.Cp)(tk,ev),threadKey:ev',
         'after': 'selectedThreadKeys:window.__sectionMulti28661?.active()?[]:(0,ec.Cp)(tk,ev),threadKey:ev'},
        {'before': 'function eU(e){let t,n=(0,o.c)(2)',
         'after': _registry + 'function eU(e){let t,n=(0,o.c)(2)'},
        {'before': 'getItems:()=>nj("context-menu"),preserveBrowserContextMenu:null==eG.renderActions||tx,children:(0,a.jsx)("div",{className:"contents",children:nD})',
         'after': 'getItems:()=>window.__sectionMulti28661.menu(`local:${tL}:${r}`,()=>nj("context-menu")),preserveBrowserContextMenu:null==eG.renderActions||tx,children:window.__sectionMulti28661.row(`local:${tL}:${r}`,()=>nj("context-menu"),nD,a.jsx,()=>{if(!r)return null;let host=tL??G.fI,account=(0,eu.p)(tk,host,r),url=`codex://threads/${r}`;return host===G.fI&&account==null?url:(0,sectionMultiNativeLink)(url,host,account)})'},
        {'before': 'getItems:()=>nj("context-menu"),preserveBrowserContextMenu:null==eG.renderActions||tx,onBeforeOpen:ny,children:nD',
         'after': 'getItems:()=>window.__sectionMulti28661.menu(`local:${tL}:${r}`,()=>nj("context-menu")),preserveBrowserContextMenu:null==eG.renderActions||tx,onBeforeOpen:ny,children:window.__sectionMulti28661.row(`local:${tL}:${r}`,()=>nj("context-menu"),nD,a.jsx,()=>{if(!r)return null;let host=tL??G.fI,account=(0,eu.p)(tk,host,r),url=`codex://threads/${r}`;return host===G.fI&&account==null?url:(0,sectionMultiNativeLink)(url,host,account)})'},
    ])
    chat = 'webview/assets/async/14459.e3d526c839.js'
    result[chat] = [{
        'before': 'getItems:e6,preserveBrowserContextMenu:eG&&!eu,onBeforeOpen:()=>(0,l9.xE)(eg,R),children:t',
        'after': 'getItems:()=>window.__sectionMulti28661.menu(`chatgpt:${D}`,e6),preserveBrowserContextMenu:eG&&!eu,onBeforeOpen:()=>(0,l9.xE)(eg,R),children:window.__sectionMulti28661.row(`chatgpt:${D}`,e6,t,r.jsx,()=>R?.id?`https://chatgpt.com/c/${encodeURIComponent(R.id)}`:null)',
    }]
    return result
