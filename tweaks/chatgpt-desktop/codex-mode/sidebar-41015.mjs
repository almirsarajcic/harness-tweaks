import assert from 'node:assert/strict';
function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, before);
  return source.replace(before, after);
}
export function transform(source) {
  source = replace(source, 'function v9(e){', `function sidebarSectionNavigation(){if(window.__sidebarSectionNavigation38863)return;window.__sidebarSectionNavigation38863=!0;let active=null;new MutationObserver(()=>{if(active!==null){let section=Array.from(document.querySelectorAll('[data-tweak-section]')).find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true")active=null}}).observe(document.body,{subtree:!0,attributes:!0,attributeFilter:["data-app-action-sidebar-section-collapsed"]});window.addEventListener("keydown",e=>{if(e.defaultPrevented||e.repeat||e.isComposing||e.keyCode===229||e.target instanceof Element&&e.target.closest('[role="dialog"],[role="menu"],input,select'))return;let m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m)return;let sections=Array.from(document.querySelectorAll('[data-tweak-section]')).filter(e=>e.getClientRects().length),index=Number(m[1])-1;if(e.ctrlKey&&e.altKey&&!e.metaKey&&!e.shiftKey){let section=sections[index];if(!section)return;let toggle=section.querySelector('[data-app-action-sidebar-section-toggle]');if(!toggle)return;e.preventDefault();e.stopImmediatePropagation();let collapsed=section.getAttribute("data-app-action-sidebar-section-collapsed")==="true";if(active===section.dataset.tweakSection&&!collapsed){active=null;toggle.click()}else{active=section.dataset.tweakSection;if(collapsed)toggle.click()}toggle.scrollIntoView({block:"nearest"});return}if(e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&active!==null){let section=sections.find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true"){active=null;return}let rows=section.querySelectorAll('[data-app-action-sidebar-thread-row]'),row=rows[index];e.preventDefault();e.stopImmediatePropagation();if(row)(row.matches('button,a[href],[role="button"]')?row:row.querySelector('button,a[href],[role="button"]'))?.click()}},!0)}function v9(e){sidebarSectionNavigation();`);
  source = replace(source, 'let e8=y;', 'let e8=eZ==="codex"?void 0:y;');
  source = replace(source, 'A=null!=e8?(0,r.jsx)(sN.q,{item:e8,group:"personal"}):e_.dotPending&&(0,r.jsx)(sN.B,{})', 'A=eZ==="codex"?null:null!=e8?(0,r.jsx)(sN.q,{item:e8,group:"personal"}):e_.dotPending&&(0,r.jsx)(sN.B,{})');
  source = replace(source, 'let tn=I,ta=tn.length>0', 'let tn=eZ==="codex"?I.filter(e=>e.id!==aE.Z.automations):I,ta=tn.length>0');
  source = replace(source, 'let tp=k;ey[66]', 'let tp=eZ==="codex"?(0,r.jsxs)(r.Fragment,{children:[k,...I.filter(e=>e.id===aE.Z.automations).map(e=>(0,r.jsx)(sD.A,{item:e,showCustomizeSidebarAction:!1,sidebarCustomizationEnabled:eU},e.id))]}):k;ey[66]');
  return source;
}
export async function replacements(chunk) {
  const modules = await chunk('276681.9a38b12394.js');
  let rail = String(modules.P6HY);
  rail = replace(rail, '{iconsOnly:s,spaceTooltip:c}=(0,o.useContext)(D.I);if(null==l)', '{iconsOnly:s,spaceTooltip:c}=(0,o.useContext)(D.I);if(e.item.id==="builtin:orbit"||e.item.id==="builtin:space")return null;if(null==l)');
  rail = replace(rail, '(0,a.jsx)(eK,{sidebarMode:w,showCustomizeSidebarAction:!1,items:x.filter(tu)})', '"codex"!==w&&(0,a.jsx)(eK,{sidebarMode:w,showCustomizeSidebarAction:!1,items:x.filter(tu)})');
  rail = replace(rail, '(0,a.jsx)(eK,{sidebarMode:b,items:D,showCustomizeSidebarAction:v})', '"codex"!==b&&(0,a.jsx)(eK,{sidebarMode:b,items:D,showCustomizeSidebarAction:v})');
  let shortcuts = String(modules.nPOj);
  shortcuts = replace(shortcuts, 'function mF(){let e,t,n,a=(0,h.c)(5),r=R.g(U.u);', 'function mF(){let e,t,n,a=(0,h.c)(5),r=R.g(U.u),sidebarNew=dp.p();');
  shortcuts = replace(shortcuts, 'a[1]!==r?(t=()=>{J.o(r,eB.V)&&r.set(dO.R,!1)},a[1]=r,a[2]=t)', 'a[1]!==sidebarNew?(t=()=>sidebarNew({selectChat:!0}),a[1]=sidebarNew,a[2]=t)');
  return { P6HY:rail, nPOj:shortcuts, D8ee:replace(String(modules.D8ee), 'ref:U,className:n,...h,children:[p,g,I,v]', 'ref:U,className:n,...h,"data-tweak-section":j?.startsWith("custom:")?j:void 0,children:[p,g,I,v]') };
}
