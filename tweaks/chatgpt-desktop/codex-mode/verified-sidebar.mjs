import assert from 'node:assert/strict';

function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, before);
  return source.replace(before, after);
}

export async function replacements(chunk) {
  const modules = await chunk('925098.bb78be93a0.js');
  const rail = String(modules.JyhB);
  let shortcuts = String(modules.US4D);
  shortcuts = replace(shortcuts, 'function f8(){let e,t,n,a=(0,d.c)(5),r=(0,O.gh)(D.u);', 'function f8(){let e,t,n,a=(0,d.c)(5),r=(0,O.gh)(D.u),sidebarNew=(0,cX.p8)();');
  shortcuts = replace(shortcuts, 'a[1]!==r?(t=()=>{(0,Z.oo)(r,eR.VS)&&r.set(dr.R5,!1)},a[1]=r,a[2]=t)', 'a[1]!==sidebarNew?(t=()=>sidebarNew({selectChat:!0}),a[1]=sidebarNew,a[2]=t)');
  return {US4D: shortcuts, JyhB: replace(rail, '{iconsOnly:s,spaceTooltip:o}=(0,c.useContext)(G.Ij);if(null==l)', '{iconsOnly:s,spaceTooltip:o}=(0,c.useContext)(G.Ij);if(e.item.id==="builtin:orbit"||e.item.id==="builtin:space")return null;if(null==l)')};
}
