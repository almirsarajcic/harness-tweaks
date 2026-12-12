import assert from 'node:assert/strict';

function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, before);
  return source.replace(before, after);
}

export function transform(source) {
  source = replace(source, 'else m=g[37];return m}function sR(e)', 'else m=g[37];return v.id===ia.Ke.orbit.destinationId||v.id===ia.Ke.space.destinationId?null:m}function sR(e)');
  source = replace(source, 'function iU(e,t,n,a){let r=[ia.Ke.scheduled,ia.Ke.space]', 'function iU(e,t,n,a){e=e.filter(e=>e.id!==ia.Ke.orbit.destinationId);let r=[ia.Ke.scheduled]');
  source = replace(source, 'let tM=S,tN=tM.length>0', 'let tM=S.filter(e=>e.id!==n8.Z0.automations),tN=tM.length>0');
  source = replace(source, 'let tX=k;eg[90]', 'let tX=(0,r.jsxs)(r.Fragment,{children:[k,...tk.filter(e=>e.id===n8.Z0.automations).map(e=>(0,r.jsx)(s8.AV,{item:e,showCustomizeSidebarAction:!1,sidebarCustomizationEnabled:e2},e.id))]});eg[90]');
  source = replace(source, 'function pQ(e){', `function sidebarSectionNavigation(){if(window.__sidebarSectionNavigation38863)return;window.__sidebarSectionNavigation38863=!0;let active=null;new MutationObserver(()=>{if(active!==null){let section=Array.from(document.querySelectorAll('[data-tweak-section]')).find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true")active=null}}).observe(document.body,{subtree:!0,attributes:!0,attributeFilter:["data-app-action-sidebar-section-collapsed"]});window.addEventListener("keydown",e=>{if(e.defaultPrevented||e.repeat||e.isComposing||e.keyCode===229||e.target instanceof Element&&e.target.closest('[role="dialog"],[role="menu"],input,select'))return;let m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m)return;let sections=Array.from(document.querySelectorAll('[data-tweak-section]')).filter(e=>e.getClientRects().length),index=Number(m[1])-1;if(e.ctrlKey&&e.altKey&&!e.metaKey&&!e.shiftKey){let section=sections[index];if(!section)return;let toggle=section.querySelector('[data-app-action-sidebar-section-toggle]');if(!toggle)return;e.preventDefault();e.stopImmediatePropagation();let collapsed=section.getAttribute("data-app-action-sidebar-section-collapsed")==="true";if(active===section.dataset.tweakSection&&!collapsed){active=null;toggle.click()}else{active=section.dataset.tweakSection;if(collapsed)toggle.click()}toggle.scrollIntoView({block:"nearest"});return}if(e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey&&active!==null){let section=sections.find(e=>e.dataset.tweakSection===active);if(!section||section.getAttribute("data-app-action-sidebar-section-collapsed")==="true"){active=null;return}let rows=section.querySelectorAll('[data-app-action-sidebar-thread-row]'),row=rows[index];e.preventDefault();e.stopImmediatePropagation();if(row)(row.matches('button,a[href],[role="button"]')?row:row.querySelector('button,a[href],[role="button"]'))?.click()}},!0)}function pQ(e){sidebarSectionNavigation();`);
  return source;
}

export async function replacements(chunk) {
  const source = String((await chunk('925098.bb78be93a0.js')).D8ee);
  let rail = String((await chunk('925098.bb78be93a0.js')).JyhB);
  rail = replace(rail, 'o=!y&&(0,a.jsx)(eE.X,{sidebarMode:b,items:k,showCustomizeSidebarAction:m})', 'o=!y&&"codex"!==b&&(0,a.jsx)(eE.X,{sidebarMode:b,items:k,showCustomizeSidebarAction:m})');
  rail = replace(rail, '(0,a.jsx)(eE.X,{sidebarMode:w,showCustomizeSidebarAction:!1,items:b.filter(e=>{let{visibleByDefault:t}=e;return!E&&!t})})', '"codex"!==w&&(0,a.jsx)(eE.X,{sidebarMode:w,showCustomizeSidebarAction:!1,items:b.filter(e=>{let{visibleByDefault:t}=e;return!E&&!t})})');
  let shortcuts = String((await chunk('925098.bb78be93a0.js')).US4D);
  shortcuts = replace(shortcuts, 'function f8(){let e,t,n,a=(0,d.c)(5),r=(0,O.gh)(D.u);', 'function f8(){let e,t,n,a=(0,d.c)(5),r=(0,O.gh)(D.u),sidebarNew=(0,cX.p8)();');
  shortcuts = replace(shortcuts, 'a[1]!==r?(t=()=>{(0,Z.oo)(r,eR.VS)&&r.set(dr.R5,!1)},a[1]=r,a[2]=t)', 'a[1]!==sidebarNew?(t=()=>sidebarNew({selectChat:!0}),a[1]=sidebarNew,a[2]=t)');
  return { US4D: shortcuts, JyhB: replace(rail, '{iconsOnly:s,spaceTooltip:o}=(0,c.useContext)(G.Ij);if(null==l)', '{iconsOnly:s,spaceTooltip:o}=(0,c.useContext)(G.Ij);if(e.item.id==="builtin:orbit"||e.item.id==="builtin:space")return null;if(null==l)'), D8ee: replace(source, 'ref:F,className:n,...h,children:[p,g,I,v]', 'ref:F,className:n,...h,"data-tweak-section":A?.startsWith("custom:")?A:void 0,children:[p,g,I,v]') };
}
