"""Build 28661: hide the Dot sidebar destination and use Cmd+. for New chat."""

CHAT = 'webview/assets/async/14459.e3d526c839.js'

# The handler calls K, the same mode-aware callback used by the New chat row.
# It is installed and removed by React as K changes, not by a global timer.
def changes():
    return {CHAT: [
        {'before': 'function eX(e){let t,n,i,o,d,u,p,g,m,b,v,y,I=(0,r.c)(42)',
         'after': 'function dotNewChatHint(){let [visible,setVisible]=(0,l.useState)(!1);(0,l.useEffect)(()=>{let timer=null,down=e=>{if((e.key==="Meta"||e.metaKey)&&timer===null)timer=setTimeout(()=>setVisible(!0),500)},clear=()=>{clearTimeout(timer),timer=null,setVisible(!1)},up=e=>{if(e.key==="Meta"||!e.metaKey)clear()},visibility=()=>{document.hidden&&clear()},blur=e=>{if(e.target===window)clear()};return window.addEventListener("keydown",down,!0),window.addEventListener("keyup",up,!0),window.addEventListener("blur",blur),document.addEventListener("visibilitychange",visibility),()=>{window.removeEventListener("keydown",down,!0),window.removeEventListener("keyup",up,!0),window.removeEventListener("blur",blur),document.removeEventListener("visibilitychange",visibility),clearTimeout(timer)}},[]);return visible?(0,a.jsx)("span",{"aria-hidden":!0,className:"shrink-0 text-codex-description select-none",children:(0,a.jsx)(S.x,{keysLabel:"⌘."})}):null}function eX(e){let t,n,i,o,d,u,p,g,m,b,v,y,I=(0,r.c)(42)'},
        {'before': 'I[29]!==B||I[30]!==G?(b=void 0,I[29]=B,I[30]=G,I[31]=b)',
         'after': 'I[29]!==B||I[30]!==G?(b=(0,a.jsx)(dotNewChatHint,{}),I[29]=B,I[30]=G,I[31]=b)'},
        {'before': 'function eZ(e){let t,n,i,o,c,d,u=(0,r.c)(42)',
         'after': 'function eZ(e){if((e.item.id==="builtin:orbit"||e.item.id.startsWith("builtin:orbit:")))return null;let t,n,i,o,c,d,u=(0,r.c)(42)'},
        {'before': 'let K=(0,eD.K)(n);I[8]!==F?',
         'after': 'let K=(0,eD.K)(n);(0,l.useEffect)(()=>{let handler=e=>{if(e.isComposing||e.keyCode===229||e.repeat||!e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.code!=="Period"||e.target instanceof Element&&e.target.closest(\'[role="dialog"],[role="menu"]\'))return;e.preventDefault();e.stopImmediatePropagation();K()};window.addEventListener("keydown",handler,!0);return()=>window.removeEventListener("keydown",handler,!0)},[K]);I[8]!==F?'},
    ]}
