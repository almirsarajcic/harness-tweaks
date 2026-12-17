import assert from 'node:assert/strict';
function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, before);
  return source.replace(before, after);
}
export function transform(source) {
  source = replace(source, 'function v9(e){', `function sidebarSectionNavigation(){if(window.__sidebarSectionNavigation38863)return;window.__sidebarSectionNavigation38863=!0;let active=null;new MutationObserver(()=>{if(active!==null){let section=Array.from(document.querySelectorAll('[data-tweak-section]')).find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true")active=null}}).observe(document.body,{subtree:!0,attributes:!0,attributeFilter:["data-app-action-sidebar-section-collapsed"]});window.addEventListener("keydown",e=>{if(e.defaultPrevented||e.repeat||e.isComposing||e.keyCode===229||e.target instanceof Element&&e.target.closest('[role="dialog"],[role="menu"],input,select'))return;let m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m)return;let sections=Array.from(document.querySelectorAll('[data-tweak-section]')).filter(e=>e.getClientRects().length),index=Number(m[1])-1;if(e.ctrlKey&&e.altKey&&!e.metaKey&&!e.shiftKey){let section=sections[index];if(!section)return;let toggle=section.querySelector('[data-app-action-sidebar-section-toggle]');if(!toggle)return;e.preventDefault();e.stopImmediatePropagation();let collapsed=section.getAttribute("data-app-action-sidebar-section-collapsed")==="true";if(active===section.dataset.tweakSection&&!collapsed){active=null;toggle.click()}else{active=section.dataset.tweakSection;if(collapsed)toggle.click()}toggle.scrollIntoView({block:"nearest"});return}if(e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&active!==null){let section=sections.find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true"){active=null;return}let rows=section.querySelectorAll('[data-app-action-sidebar-thread-row]'),row=rows[index];e.preventDefault();e.stopImmediatePropagation();if(row)(row.matches('button,a[href],[role="button"]')?row:row.querySelector('button,a[href],[role="button"]'))?.click()}},!0)}function v9(e){sidebarSectionNavigation();`);
  source = replace(source, 'let e8=y;', 'let e8=eZ==="codex"?void 0:y;');
  source = replace(source, 'j=null!=e8?(0,r.jsx)(sN.q,{item:e8,group:"personal"}):e_.dotPending&&(0,r.jsx)(sN.B,{})', 'j=eZ==="codex"?null:null!=e8?(0,r.jsx)(sN.q,{item:e8,group:"personal"}):e_.dotPending&&(0,r.jsx)(sN.B,{})');
  return source;
}
export async function replacements(chunk) {
  const modules = await chunk('832345.d5b6982085.js');
  let rail = String(modules.P6HY);
  rail = replace(rail, '{iconsOnly:s,spaceTooltip:c}=(0,o.useContext)(D.I);if(null==l)', '{iconsOnly:s,spaceTooltip:c}=(0,o.useContext)(D.I);if(e.item.id==="builtin:orbit"||e.item.id==="builtin:space")return null;if(null==l)');
  rail = replace(rail, '(0,a.jsx)(eK,{sidebarMode:w,showCustomizeSidebarAction:!1,items:x.filter(tu)})', '"codex"!==w&&(0,a.jsx)(eK,{sidebarMode:w,showCustomizeSidebarAction:!1,items:x.filter(tu)})');
  rail = replace(rail, '(0,a.jsx)(eK,{sidebarMode:b,items:D,showCustomizeSidebarAction:v})', '"codex"!==b&&(0,a.jsx)(eK,{sidebarMode:b,items:D,showCustomizeSidebarAction:v})');
  rail = replace(rail, 'F=A.directDestinationIds.flatMap(e=>{let t=P.get(e);return null==t?[]:[t]});', 'F=A.directDestinationIds.flatMap(e=>{let t=P.get(e);return null==t?[]:[t]});if(b==="codex")F=[...p.filter(e=>e.id===ed.Z.automations),...F.filter(e=>e.id!==ed.Z.automations)];');
  let shortcuts = String(modules.NVxK);
  shortcuts = replace(shortcuts, 'function mF(){let e,t,n,a=(0,h.c)(5),r=R.g(U.u);', 'function mF(){let e,t,n,a=(0,h.c)(5),r=R.g(U.u),sidebarNew=dp.p();');
  shortcuts = replace(shortcuts, 'a[1]!==r?(t=()=>{J.o(r,eB.V)&&r.set(dk.R,!1)},a[1]=r,a[2]=t)', 'a[1]!==sidebarNew?(t=()=>sidebarNew({selectChat:!0}),a[1]=sidebarNew,a[2]=t)');
  let section = String(modules.D8ee);
  section = replace(section, 'y,b=(0,r.c)(46),{children:x,followingSections:I', 'y,b=(0,r.c)(47),{children:x,followingSections:I');
  section = replace(section, 'b[37]!==B||b[38]!==I||b[39]!==U', 'b[46]!==A||b[37]!==B||b[38]!==I||b[39]!==U');
  section = replace(section, 'ref:U,className:n,...h,children:[p,g,I,v]', 'ref:U,className:n,...h,"data-tweak-section":A?.startsWith("custom:")?A:void 0,children:[p,g,I,v]');
  section = replace(section, 'b[44]=p,b[45]=y):y=b[45]', 'b[44]=p,b[45]=y,b[46]=A):y=b[45]');
  return { P6HY:rail, NVxK:shortcuts, D8ee:section };
}
