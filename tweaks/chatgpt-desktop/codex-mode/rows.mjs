import assert from 'node:assert/strict';

const selection = `
const tweakSelections=new WeakMap(),tweakSelectionKeys=new WeakSet();
function tweakHasSelection(scope){return tweakSelectionKeys.has(scope.get(v.GV))}
function tweakClearSelection(scope){const state=tweakSelections.get(scope);if(!state)return;state.events.abort();if(tweakHasSelection(scope))(0,v.iS)(scope,new Set());tweakSelections.delete(scope)}
function tweakToggleSelection(scope,key){const state=tweakSelections.get(scope),keys=new Set(tweakHasSelection(scope)?scope.get(v.GV):[]);if(!keys.delete(key))keys.add(key);if(!keys.size){tweakClearSelection(scope);return}state?.events.abort();const events=new AbortController(),options={capture:true,signal:events.signal},clear=()=>tweakClearSelection(scope);document.addEventListener("keydown",event=>{if(event.key==="Escape")clear()},options);document.addEventListener("click",event=>{if(!event.metaKey&&!event.ctrlKey&&event.target instanceof Element&&!event.target.closest('[role="menu"],[role="menuitem"],[role="menuitemcheckbox"]'))clear()},options);tweakSelectionKeys.add(keys);tweakSelections.set(scope,{events});(0,v.iS)(scope,keys)}
`;
const batch = `
function tweakBatch({scope,items,keys,onSelect}){const threads=keys.map(key=>scope.get(c.hQ,key));if(threads.some(thread=>thread?.kind!=="local"||!thread.conversationId))return[];const links=threads.map(({hostId,conversationId,summary})=>{const host=hostId??summary?.hostId??l.fI,access=(0,tweakAccess.p)(scope,host,conversationId),link=\`codex://threads/\${conversationId}\`;return host===l.fI&&access==null?link:(0,tweakLink.Ch)(link,host,access)});const copy={id:"copy-selected-deep-links",icon:tweakIcons.ibM,message:{id:"sidebar.copySelectedDeepLinks",defaultMessage:"Copy deep links"},onSelect:()=>tweakClipboard.appServices.clipboard.writeText([...new Set(links)].join("\\n"))};if(!items.some(item=>item.id==="move-to-custom-section"))return[copy];const pinned=scope.get(d.q_);const section=(0,a.Rc)(scope,keys.map(s.h8),{isPinned:true,onUnpin:async itemKey=>{const key=(0,v.bO)(itemKey),thread=scope.get(c.hQ,key),id=(0,g.a)(thread),isPinned=id==null?thread?.kind==="local"&&thread.pendingWorktree?.isPinned===true:pinned.has(id);return !isPinned||await onSelect("unpin-thread",key)!==false}})[0];if(!section)return[copy];const submenu=section.submenu.flatMap(item=>{const remove=item.id==="remove-from-custom-section";if(!remove&&!item.id.startsWith("move-to-custom-section:"))return[];return[{...item,...(remove?{id:"clear-selected-sections",messageValues:void 0,message:{id:"sidebar.customSections.clearSelected",defaultMessage:"Clear section"}}:{}),onSelect:()=>{item.onSelect();tweakMulti.clearTweakSelection(scope)}}]});return[copy,{...section,submenu}]}
`;
const helpers = `
function tweakOrder(items){const first=["fork","move-thread-to-project","move-to-project"].flatMap(id=>items.filter(item=>item.id===id));if(!first.length)return items;const rest=items.filter(item=>!first.includes(item));while(rest[0]?.type==="separator")rest.shift();return rest.length?[...first,{id:"tweak-row-separator",type:"separator"},...rest]:first}
function tweakBase(title){return typeof title==="string"&&/^Base\\s*(?:·|:)\\s*\\S/i.test(title.trim())&&!/ \\((?:[2-9]|[1-9]\\d+)\\)$/.test(title.trim())}
function tweakChoices(items){const group=items?.find(item=>item.id==="fork"&&item.enabled!==false),choices=group?.submenu??items?.filter(item=>item.id==="fork-into-local")??[];return choices.filter(item=>item.enabled!==false&&typeof item.onSelect==="function")}
function tweakMap(getItems,filter){return signal=>{const result=getItems(signal);return Array.isArray(result)?filter(result):{...result,read:()=>filter(result.read())}}}
function tweakRows({copy,getItems,base}){const stop=e=>e.stopPropagation(),noop=()=>{},section=tweakMap(getItems,items=>items.find(item=>item.id==="move-to-custom-section")?.submenu??[]),fork=tweakMap(getItems,tweakChoices);return(0,o.jsxs)(o.Fragment,{children:[base?(0,o.jsx)(eS,{ariaLabel:"Fork base chat",directTrigger:true,icon:(0,o.jsx)(A.bxT,{}),getItems:fork,onOpenChange:noop}):null,(0,o.jsx)("span",{onPointerDown:stop,onClick:stop,children:(0,o.jsx)(ey.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:true,"aria-label":"Copy deep link",onClick:copy,children:(0,o.jsx)(A.ibM,{})})}),(0,o.jsx)(eS,{ariaLabel:"Section",directTrigger:true,icon:(0,o.jsx)(A.gYX,{}),getItems:section,onOpenChange:noop})]})}
`;
function change(source, before, after) { assert.equal(source.split(before).length, 2, before); return source.replace(before, after); }
export async function replacements(chunk) {
  const modules = await chunk('510451.b4b4995802.js');
  let select = String(modules.CwF3), menu = String(modules.eQ5p), row = String(modules.oprL), layout = String(modules.cSic);
  select=change(select,'let C=(0,r.vP)(d.u,null)',selection+'let C=(0,r.vP)(d.u,null)');
  select=change(select,'return n(v.Co)&&e.size>1&&null!=o&&e.has(o)&&e.has(t)','return n(v.Co)&&e.has(t)&&(tweakSelectionKeys.has(e)||e.size>1&&null!=o&&e.has(o))');
  select=change(select,'return e.get(v.Co)&&null!=o&&n.has(o)&&n.has(t)?Array.from(n):[t]','return e.get(v.Co)&&n.has(t)&&(tweakSelectionKeys.has(n)||null!=o&&n.has(o))?Array.from(n):[t]');
  select=change(select,'Cp:A,Q7:j,Ry:w,p:function','Cp:A,Q7:j,Ry:w,hasTweakSelection:tweakHasSelection,clearTweakSelection:tweakClearSelection,p:function');
  select=change(select,'if(null==a||"remote"===a.kind||null!=t.target.closest("[data-interactive-row-link]")','if(a?.kind==="local"&&t.button===0&&t.metaKey&&!t.ctrlKey&&!t.altKey&&!t.shiftKey&&S(r)&&r.getAttribute("data-app-action-sidebar-thread-host-id")===c.fI&&null!=e.get(u.ic,a.threadId)){t.preventDefault();t.stopPropagation();tweakToggleSelection(e,a.key);return}if(null==a||"remote"===a.kind||null!=t.target.closest("[data-interactive-row-link]")');
  menu=change(menu,'m=n("xthX");let f=', 'm=n("xthX"),tweakMulti=n("CwF3"),tweakIcons=n("bVeK"),tweakClipboard=n("GaA7"),tweakAccess=n("R54d"),tweakLink=n("Bc5r");'+batch+'let f=');
  menu=change(menu,'if(b.length<2)return t;let I=', 'if(b.length<2)return t;if(tweakMulti.hasTweakSelection(e))return tweakBatch({scope:e,items:t,keys:b,onSelect:u});let I=');
  row=change(row,'function eS(e){',helpers+'function eS(e){');
  row=change(row,'b=(0,r.c)(32),{ariaLabel:x,getItems:I,onOpenChange:k}=e','b=(0,r.c)(35),{ariaLabel:x,getItems:I,onOpenChange:k,icon:tweakIcon,directTrigger:tweakDirect}=e');
  row=change(row,'b[20]!==x?(m=', 'b[20]!==x||b[32]!==M||b[33]!==P||b[34]!==tweakDirect?(m=');
  row=change(row,'children:v}),b[20]=x','children:tweakIcon??v,onClick:tweakDirect?e=>{e.stopPropagation();if(!P)M()}:void 0}),b[20]=x,b[32]=M,b[33]=P,b[34]=tweakDirect');
  row=change(row,'if(null==v&&null==f&&null==T&&null==p)return null','if(!e.tweakRowActions&&null==v&&null==f&&null==T&&null==p)return null');
  row=change(row,'let T=t,[M,R]', 'let T=e.tweakRowActions?null:t,[M,R]');
  row=change(row,'let H=null==T?_:null;', 'let H=e.tweakRowActions?(0,o.jsx)(tweakRows,{...e.tweakRowActions}):null==T?_:null;');
  row=change(row,'let nq=th;tT[155]', 'let nq=th,baseTitle=tweakBase(tB.get(eg.e,t2)??tL?.title??e8.titleOverride);tT[155]');
  row=change(row,'let nO=tv;', 'let nO=!tX&&!tU&&ea===et.fI?()=>{let items=tv();return Array.isArray(items)?tweakOrder(items):Promise.resolve(items).then(tweakOrder)}:tv;');
  row=change(row,'tT[184]!==tL?(tg=', 'tT[184]!==tL||tT[274]!==baseTitle?(tg=');
  row=change(row,'"context-menu"===e&&tL?.parentThreadId==null', '"context-menu"===e&&(tL?.parentThreadId==null||baseTitle)');
  row=change(row,'tT[184]=tL,tT[185]=tg)', 'tT[184]=tL,tT[274]=baseTitle,tT[185]=tg)');
  row=change(row,'tS,tT=(0,r.c)(274)', 'tS,tT=(0,r.c)(275)');
  row=change(row,'tT[200]!==nK?(tf=', 'tT[200]!==nK||tT[275]!==baseTitle||tT[276]!==tX||tT[277]!==tU?(tf=');
  row=change(row,'tS,tT=(0,r.c)(275)', 'tS,tT=(0,r.c)(280)');
  row=change(row,'primaryAction:n,archive:null!=t', 'primaryAction:n,tweakRowActions:!tX&&!tU&&ea===et.fI?{copy:()=>(0,D.hx)(tB,b,ea,(0,eI.p)(tB,ea,b)),getItems:()=>nD("context-menu"),base:baseTitle}:void 0,archive:null!=t');
  row=change(row,'tT[200]=nK,tT[201]=tf)', 'tT[200]=nK,tT[275]=baseTitle,tT[276]=tX,tT[277]=tU,tT[201]=tf)');
  row=change(row,'nG=+!!nK+(t5&&tG?1:0)', 'nG=!tX&&!tU&&ea===et.fI?(baseTitle?3:2):+!!nK+(t5&&tG?1:0)');
  row=change(row,'tT[217]!==n$?(tI=', 'tT[217]!==n$||tT[278]!==tU||tT[279]!==ea?(tI=');
  row=change(row,'...e8.dataAttributes,"data-sidebar-thread-actions-disabled":n$', '...e8.dataAttributes,"data-tweak-row-actions":!tX&&!tU&&ea===et.fI?"true":void 0,"data-sidebar-thread-actions-disabled":n$');
  row=change(row,'tT[217]=n$,tT[218]=tI)', 'tT[217]=n$,tT[278]=tU,tT[279]=ea,tT[218]=tI)');
  layout=change(layout,'function(e,t,n){', 'function(e,t,n){if(!document.getElementById("tweak-row-layout")){let style=document.createElement("style");style.id="tweak-row-layout";style.textContent="[data-tweak-row-actions=true]:hover [data-tweak-reserve],[data-tweak-row-actions=true]:focus-within [data-tweak-reserve]{min-width:var(--tweak-reserve)!important}[data-tweak-row-actions=true]:hover [data-thread-title],[data-tweak-row-actions=true]:focus-within [data-thread-title]{overflow:hidden}";document.head.appendChild(style)}');
  layout=change(layout,'nV=na?null:tA??null', 'nV=na||t4?.["data-tweak-row-actions"]==="true"?null:tA??null');
  layout=change(layout,'eR=nH?null:(0,o.jsx)("div",{className:', 'eR=nH?null:(0,o.jsx)("div",{"data-tweak-reserve":oe>=4?"":void 0,style:oe>=4?{"--tweak-reserve":`${oe*26+2}px`}:void 0,className:');
  for(const source of [select,menu,row,layout]) new Function('return ('+source+')');
  return {CwF3:select,eQ5p:menu,oprL:row,cSic:layout};
}
