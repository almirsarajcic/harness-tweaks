"""Build 28661: section shortcuts, scoped to the mounted custom sections."""

import json

CHAT = 'webview/assets/async/14459.e3d526c839.js'

LOCAL_ROW = 'webview/assets/async/903643.9dbc99d7cb.js'
LAYOUT = 'webview/assets/async/412917.f1107e2074.js'

BADGE_CSS = '''body[data-tweak-active-section][data-tweak-control] [data-tweak-stock-shortcut] {
  display: none !important;
}
body[data-tweak-active-section][data-tweak-control] .group:not(:hover, :focus-visible, :has(:focus-visible))
  [data-tweak-section-shortcut]:has([data-tweak-section-number]) {
  display: inline-flex !important;
  flex: none;
  margin-inline-start: 4px;
  pointer-events: none;
}
[data-tweak-section-number]::after { content: "⌃" attr(data-tweak-section-number); }'''

# This deliberately uses the existing heading and row controls so that the
# app's own collapse and navigation callbacks remain responsible for state.
HELPER = r'''function sectionNavigationInstall(){if(window.__sectionNavigation28661)return;let active=null,pending=null;const sections=()=>Array.from(document.querySelectorAll('[data-tweak-section]')).filter(e=>e.getClientRects().length),blocked=e=>e instanceof Element&&!!e.closest('[role="dialog"],[role="menu"],input,select');window.__sectionNavigation28661=!0;let style=document.createElement("style");style.textContent=''' + json.dumps(BADGE_CSS, ensure_ascii=False) + r''';document.head.appendChild(style);const clearActive=()=>{active=null;document.body.removeAttribute("data-tweak-active-section")},expanded=section=>section?.querySelector('button[aria-expanded]')?.getAttribute("aria-expanded")==="true";const select=section=>{active=section.dataset.tweakSection;pending=null;document.body.setAttribute("data-tweak-active-section","")};const updateBadges=()=>{for(const e of document.querySelectorAll('[data-tweak-section-number]'))e.removeAttribute("data-tweak-section-number");let section=sections().find(e=>e.dataset.tweakSection===active);if(!section)return;let seen=new Set;for(const title of section.querySelectorAll('[data-thread-title]')){let row=title.closest('a[href],button,[role=button]');if(!row||seen.has(row))continue;seen.add(row);if(seen.size<=9)row.querySelector("[data-tweak-section-shortcut] kbd")?.setAttribute("data-tweak-section-number",String(seen.size))}};new MutationObserver(()=>{let all=sections();if(active!==null&&!expanded(all.find(e=>e.dataset.tweakSection===active)))clearActive();if(pending!==null){let section=all.find(e=>e.dataset.tweakSection===pending);if(!section)pending=null;else if(expanded(section))select(section)}updateBadges()}).observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["aria-expanded"]});let controls=new Set;const resetControl=()=>{controls.clear();document.body.removeAttribute("data-tweak-control")},controlCode=e=>/^Control(?:Left|Right)$/.test(e.code)?e.code:e.key==="Control"?"Control":null;window.addEventListener("keydown",e=>{let code=controlCode(e);if(code&&!e.isComposing){controls.add(code);document.body.setAttribute("data-tweak-control","")}},!0);window.addEventListener("keyup",e=>{let code=controlCode(e);if(code){controls.delete(code);if(!controls.size||!e.ctrlKey)resetControl()}},!0);window.addEventListener("blur",resetControl);document.addEventListener("visibilitychange",()=>{if(document.hidden)resetControl()});window.addEventListener("keydown",e=>{if(e.defaultPrevented||e.repeat||e.isComposing||e.keyCode===229||blocked(e.target))return;let m=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);if(!m)return;let index=Number(m[1])-1,all=sections();if(e.altKey&&!e.metaKey&&!e.shiftKey&&e.ctrlKey){let section=all[index];if(!section)return;let toggle=section.querySelector('button[aria-expanded]');if(!toggle)return;e.preventDefault();e.stopImmediatePropagation();pending=null;if(active===section.dataset.tweakSection&&expanded(section)){clearActive();toggle.click()}else{clearActive();if(expanded(section))select(section);else{pending=section.dataset.tweakSection;toggle.click();if(expanded(section))select(section)}}updateBadges();toggle.scrollIntoView({block:"nearest"});return}if(e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&active!==null){let section=all.find(e=>e.dataset.tweakSection===active);if(!section||!expanded(section)){clearActive();updateBadges();return}e.preventDefault();e.stopImmediatePropagation();let rows=Array.from(section.querySelectorAll('[data-thread-title]')).map(e=>e.closest('a[href],button,[role=button]')).filter((e,i,a)=>e&&a.indexOf(e)===i);rows[index]?.click()}},!0)}'''


def changes():
    # Use the app's keycap in the in-flow trailing line. Tag only stock chat
    # shortcut hints so unrelated status indicators and shortcuts stay visible.
    return {
        CHAT: [
            {'before': 'function dg(e){let t,n,a,o,s,d,u=(0,i.c)(27)',
             'after': HELPER + 'function dg(e){sectionNavigationInstall();let t,n,a,o,s,d,u=(0,i.c)(27)'},
            {'before': 'containerId:w,children:s}),u[24]=s,u[25]=w,u[26]=d)',
             'after': 'containerId:w,children:(0,r.jsx)("div",{"data-tweak-section":y.id,children:s})}),u[24]=s,u[25]=w,u[26]=d)'},
            {'before': 'className:(0,o.A)(nU.S,"text-codex-description"),children:(0,r.jsx)(sG.x,{keysLabel:eY})',
             'after': '"data-tweak-stock-shortcut":!0,className:(0,o.A)(nU.S,"text-codex-description"),children:(0,r.jsx)(sG.x,{keysLabel:eY})'},
        ],
        LOCAL_ROW: [
            {'before': 'className:(0,i.A)(b.S,"text-codex-description"),children:(0,r.jsx)(v.x,{keysLabel:eE})',
             'after': '"data-tweak-stock-shortcut":!0,className:(0,i.A)(b.S,"text-codex-description"),children:(0,r.jsx)(v.x,{keysLabel:eE})'},
        ],
        LAYOUT: [
            {'before': 'function K(e){return null!=e}function L(e){e.target===e.currentTarget',
             'after': 'function sectionShortcutSlot(){return (0,a.jsx)("span",{"data-tweak-section-shortcut":!0,"aria-hidden":!0,style:{display:"none"},className:"text-codex-description",children:(0,a.jsx)(n("e2yU").x,{keysLabel:null})})}function K(e){return null!=e}function L(e){e.target===e.currentTarget'},
            {'before': 'children:[eL,rl]}),eq[294]=eL,eq[295]=rl,eq[296]=eG)',
             'after': 'children:[eL,(0,a.jsx)(sectionShortcutSlot,{}),rl]}),eq[294]=eL,eq[295]=rl,eq[296]=eG)'},
        ],
    }
