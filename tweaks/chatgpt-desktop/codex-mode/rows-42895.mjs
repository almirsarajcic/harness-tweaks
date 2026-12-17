import assert from 'node:assert/strict';

const selection = `
const tweakSelections=new WeakMap(),tweakSelectionKeys=new WeakSet();
function tweakHasSelection(scope){return tweakSelectionKeys.has(scope.get(g.G))}
function tweakClearSelection(scope){const state=tweakSelections.get(scope);if(!state)return;state.events.abort();if(tweakHasSelection(scope))g.i(scope,new Set());tweakSelections.delete(scope)}
function tweakToggleSelection(scope,key){const state=tweakSelections.get(scope),keys=new Set(tweakHasSelection(scope)?scope.get(g.G):[]);if(!keys.delete(key))keys.add(key);if(!keys.size){tweakClearSelection(scope);return}state?.events.abort();const events=new AbortController(),options={capture:true,signal:events.signal},clear=()=>tweakClearSelection(scope);document.addEventListener("keydown",event=>{if(event.key==="Escape")clear()},options);document.addEventListener("click",event=>{if(!event.metaKey&&!event.ctrlKey&&event.target instanceof Element&&!event.target.closest('[role="menu"],[role="menuitem"],[role="menuitemcheckbox"]'))clear()},options);tweakSelectionKeys.add(keys);tweakSelections.set(scope,{events});g.i(scope,keys)}
`;
const batch = `
function tweakBatch({scope,items,keys,onSelect}){const threads=keys.map(key=>scope.get(c.h,key));if(threads.some(thread=>thread?.kind!=="local"||!thread.conversationId))return[];const links=threads.map(({hostId,conversationId,summary})=>{const host=hostId??summary?.hostId??i.f,access=(0,tweakAccess.p)(scope,host,conversationId),link=\`codex://threads/\${conversationId}\`;return host===i.f&&access==null?link:(0,tweakLink.C)(link,host,access)});const copy={id:"copy-selected-deep-links",icon:tweakIcons.U0,message:{id:"sidebar.copySelectedDeepLinks",defaultMessage:"Copy deep links"},onSelect:()=>tweakClipboard.appServices.clipboard.writeText([...new Set(links)].join("\\n"))};if(!items.some(item=>item.id==="move-to-custom-section"))return[copy];const pinned=scope.get(d.q);const section=(0,l.R)(scope,keys.map(s.h),{isPinned:true,onUnpin:async itemKey=>{const key=(0,m.b)(itemKey),thread=scope.get(c.h,key),id=(0,g.a)(thread),isPinned=id==null?thread?.kind==="local"&&thread.pendingWorktree?.isPinned===true:pinned.has(id);return !isPinned||await onSelect("unpin-thread",key)!==false}})[0];if(!section)return[copy];const submenu=section.submenu.flatMap(item=>{const remove=item.id==="remove-from-custom-section";if(!remove&&!item.id.startsWith("move-to-custom-section:"))return[];return[{...item,...(remove?{id:"clear-selected-sections",messageValues:void 0,message:{id:"sidebar.customSections.clearSelected",defaultMessage:"Clear section"}}:{}),onSelect:()=>{item.onSelect();tweakMulti.clearTweakSelection(scope)}}]});return[copy,{...section,submenu}]}
`;
const helpers = `
function tweakOrder(items){const first=["fork","move-thread-to-project","move-to-project"].flatMap(id=>items.filter(item=>item.id===id));if(!first.length)return items;const rest=items.filter(item=>!first.includes(item));while(rest[0]?.type==="separator")rest.shift();return rest.length?[...first,{id:"tweak-row-separator",type:"separator"},...rest]:first}
function tweakBase(title){return typeof title==="string"&&/^Base\\s*(?:·|:)\\s*\\S/i.test(title.trim())&&!/ \\((?:[2-9]|[1-9]\\d+)\\)$/.test(title.trim())}
function tweakChoices(items){const group=items?.find(item=>item.id==="fork"&&item.enabled!==false),choices=group?.submenu??items?.filter(item=>item.id==="fork-into-local")??[];return choices.filter(item=>item.enabled!==false&&typeof item.onSelect==="function")}
function tweakMap(getItems,filter){return signal=>{const result=getItems(signal);return Array.isArray(result)?filter(result):{...result,read:()=>filter(result.read())}}}
function tweakRows({copy,getItems,base}){const stop=e=>e.stopPropagation(),noop=()=>{},section=tweakMap(getItems,items=>items.find(item=>item.id==="move-to-custom-section")?.submenu??[]),fork=tweakMap(getItems,tweakChoices),icon=component=>(0,r.jsx)(component,{});return(0,r.jsxs)(r.Fragment,{children:[base?(0,r.jsx)(eM,{ariaLabel:"Fork base chat",directTrigger:true,icon:icon(S.b),getItems:fork,onOpenChange:noop}):null,(0,r.jsx)("span",{onPointerDown:stop,onClick:stop,children:(0,r.jsx)(ek.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:true,"aria-label":"Copy deep link",onClick:copy,children:icon(S.U0)})}),(0,r.jsx)(eM,{ariaLabel:"Section",directTrigger:true,icon:icon(S.Ix),getItems:section,onOpenChange:noop})]})}
`;
function change(source, before, after) { assert.equal(source.split(before).length, 2, before); return source.replace(before, () => after); }
export async function replacements(chunk) {
  const modules = await chunk('471129.661820120b.js');
  const layouts = await chunk('579057.1d4b45e083.js');
  let select = String(modules.CwF3), menu = String(modules.eQ5p), row = String(modules.qoE4), layout = String(layouts.cSic);
  select=change(select,'let k=r.E(s.u,e=>e.signal$(null,null))',selection+'let k=r.E(s.u,e=>e.signal$(null,null))');
  select=change(select,'return n(g.j)&&e.size>1&&null!=r&&e.has(r)&&e.has(t)','return n(g.j)&&e.has(t)&&(tweakSelectionKeys.has(e)||e.size>1&&null!=r&&e.has(r))');
  select=change(select,'return e.get(g.j)&&null!=r&&n.has(r)&&n.has(t)?Array.from(n):[t]','return e.get(g.j)&&n.has(t)&&(tweakSelectionKeys.has(n)||null!=r&&n.has(r))?Array.from(n):[t]');
  select=change(select,'Q:S,R:y,j:A,p:function','Q:S,R:y,j:A,hasTweakSelection:tweakHasSelection,clearTweakSelection:tweakClearSelection,p:function');
  select=change(select,'if(null==s||"remote"===s.kind||null!=t.target.closest("[data-interactive-row-link]")','if(s?.kind==="local"&&t.button===0&&t.metaKey&&!t.ctrlKey&&!t.altKey&&!t.shiftKey&&w(i)&&i.getAttribute("data-app-action-sidebar-thread-host-id")===u.f&&null!=e.get(d._,s.threadId)){t.preventDefault();t.stopPropagation();tweakToggleSelection(e,s.key);return}if(null==s||"remote"===s.kind||null!=t.target.closest("[data-interactive-row-link]")');
  menu=change(menu,'f=n("xthX");let v=', 'f=n("xthX"),tweakMulti=n("CwF3"),tweakIcons=n("bVeK"),tweakClipboard=n("GaA7"),tweakAccess=n("R54d"),tweakLink=n("Bc5r");'+batch+'let v=');
  menu=change(menu,'if(b.length<2)return t;let x=', 'if(b.length<2)return t;if(tweakMulti.hasTweakSelection(e))return tweakBatch({scope:e,items:t,keys:b,onSelect:u});let x=');
  row=change(row,'function eM(e){',helpers+'function eM(e){');
  row=change(row,'b=(0,o.c)(32),{ariaLabel:I,getItems:x,onOpenChange:C}=e','b=(0,o.c)(37),{ariaLabel:I,getItems:C,onOpenChange:x,icon:tweakIcon,directTrigger:tweakDirect}=e');
  row=change(row,'b[17]!==k?(g=k.formatMessage({id:"sidebar.threadActions.moreTooltip",defaultMessage:"More"}),b[17]=k,b[18]=g)', 'b[17]!==k||b[34]!==tweakDirect||b[35]!==I?(g=tweakDirect?I:k.formatMessage({id:"sidebar.threadActions.moreTooltip",defaultMessage:"More"}),b[17]=k,b[34]=tweakDirect,b[35]=I,b[18]=g)');
  row=change(row,'b[20]!==I?(f=', 'b[20]!==I||b[32]!==R||b[33]!==_||b[36]!==tweakDirect?(f=');
  row=change(row,'children:m}),b[20]=I','children:tweakIcon??m,onPointerDownCapture:tweakDirect?e=>{e.preventDefault();e.stopPropagation()}:void 0,onClick:tweakDirect?e=>{e.preventDefault();e.stopPropagation();if(!_)R()}:void 0}),b[20]=I,b[32]=R,b[33]=_,b[36]=tweakDirect');
  row=change(row,'if(null==m&&null==p&&null==R&&null==b)return null','if(!e.tweakRowActions&&null==m&&null==p&&null==R&&null==b)return null');
  row=change(row,'let R=t,[j,P]','let R=e.tweakRowActions?null:t,[j,P]');
  row=change(row,'let W=null==R?N:null;', 'let W=e.tweakRowActions?(0,r.jsx)(tweakRows,{...e.tweakRowActions}):null==R?N:null;');
  row=change(row,'tR=(0,o.c)(276)','tR=(0,o.c)(282)');
  row=change(row,'let nq=tu;', 'let nq=tu,baseTitle=tweakBase(tq.get(en.s(tB?.title,e9.titleOverride),t3)??tB?.title??e9.titleOverride);');
  row=change(row,'tR[186]!==tB?(tm=', 'tR[186]!==tB||tR[276]!==baseTitle?(tm=');
  row=change(row,'"context-menu"===e&&tB?.parentThreadId==null', '"context-menu"===e&&(tB?.parentThreadId==null||baseTitle)');
  row=change(row,'tR[186]=tB,tR[187]=tm)', 'tR[186]=tB,tR[276]=baseTitle,tR[187]=tm)');
  row=change(row,'let nF=tf;', 'let nF=!tJ&&!t$&&es===et.f?()=>{let items=tf();return Array.isArray(items)?tweakOrder(items):Promise.resolve(items).then(tweakOrder)}:tf;');
  row=change(row,'tR[202]!==nG?(tp=', 'tR[202]!==nG||tR[277]!==baseTitle||tR[278]!==tJ||tR[279]!==t$?(tp=');
  row=change(row,'primaryAction:n,archive:null!=t', 'primaryAction:n,tweakRowActions:!tJ&&!t$&&es===et.f?{copy:()=>H.h(tq,b,es,eC.p(tq,es,b)),getItems:()=>nK("context-menu"),base:baseTitle}:void 0,archive:null!=t');
  row=change(row,'tR[202]=nG,tR[203]=tp)', 'tR[202]=nG,tR[277]=baseTitle,tR[278]=tJ,tR[279]=t$,tR[203]=tp)');
  row=change(row,'nY=+!!nG+(t6&&tY?1:0)', 'nY=!tJ&&!t$&&es===et.f?(baseTitle?3:2):+!!nG+(t6&&tY?1:0)');
  row=change(row,'tR[219]!==n1?(tC=', 'tR[219]!==n1||tR[280]!==t$||tR[281]!==es?(tx=');
  row=change(row,'...e9.dataAttributes,"data-sidebar-thread-actions-disabled":n1', '...e9.dataAttributes,"data-tweak-row-actions":!tJ&&!t$&&es===et.f?"true":void 0,"data-sidebar-thread-actions-disabled":n1');
  row=change(row,'tR[219]=n1,tR[220]=tC)', 'tR[219]=n1,tR[280]=t$,tR[281]=es,tR[220]=tC)');
  layout=change(layout,'function(e,t,a){', 'function(e,t,a){if(!document.getElementById("tweak-row-layout")){let style=document.createElement("style");style.id="tweak-row-layout";style.textContent="[data-tweak-row-actions=true]:hover [data-tweak-reserve],[data-tweak-row-actions=true]:focus-within [data-tweak-reserve]{min-width:var(--tweak-reserve)!important}[data-tweak-row-actions=true]:hover [data-thread-title],[data-tweak-row-actions=true]:focus-within [data-thread-title]{overflow:hidden}";document.head.appendChild(style)}');
  layout=change(layout,'aH=ac?null:tM??null', 'aH=ac||t9?.["data-tweak-row-actions"]==="true"?null:tM??null');
  layout=change(layout,'eD=aX?null:(0,n.jsx)("div",{className:', 'eD=aX?null:(0,n.jsx)("div",{"data-tweak-reserve":na>=4?"":void 0,style:na>=4?{"--tweak-reserve":`${na*26+2}px`}:void 0,className:');
  for(const source of [select,menu,row,layout]) new Function('return ('+source+')');
  return {CwF3:select,eQ5p:menu,qoE4:row,cSic:layout};
}
