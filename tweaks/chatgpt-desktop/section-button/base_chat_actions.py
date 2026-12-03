"""Build 28661: identify base chat rows and expose their native fork choices.

The menu delegates to stock callbacks. It does not rename, send, infer a
project from a title, or attempt to prepare a refresh in the source chat.
"""

ROW = 'webview/assets/async/364303.020d70cb36.js'
LAYOUT = 'webview/assets/async/412917.f1107e2074.js'

HELPER = r'''function MeasuredSidebarActions(props) {
  const rail = d.useRef(null);
  d.useLayoutEffect(() => {
    const el = rail.current;
    const row = el?.closest('[data-app-action-sidebar-thread-id]');
    if (!row) return;
    if (!document.getElementById('sidebar-action-width-28661')) {
      const style = document.createElement('style');
      style.id = 'sidebar-action-width-28661';
      const actionRow = '[data-app-action-sidebar-thread-id]:has([data-sidebar-action-rail])';
      const active = `${actionRow}:is(:hover,:focus-within,:has([data-sidebar-actions-visible]),:has([data-sidebar-action-rail] [data-state="open"]))`;
      const title = `${active} [data-thread-title][data-marquee-text]`;
      const clip = `${title} > span`;
      style.textContent = `
        @media (hover: hover) {
          ${active} [data-sidebar-action-spacer] {
            min-width: calc(var(--sidebar-action-width-28661, 0px) + 4px) !important;
          }
          ${title} { --marquee-left-fade: 0px; }
          ${clip} { mask-image: none !important; }
          ${clip} > span {
            display: block; width: 100%; min-width: 0; animation: none !important; transform: none !important;
          }
          ${clip} [data-marquee-content] {
            display: block; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
          }
          ${clip} [data-marquee-copy] { display: none; }
        }
      `;
      document.head.appendChild(style);
    }
    const update = () => {
      const box = el.getBoundingClientRect();
      const left = Math.min(box.left, ...Array.from(el.children, child => child.getBoundingClientRect().left));
      row.style.setProperty('--sidebar-action-width-28661', `${Math.ceil(box.right - left)}px`);
    };
    const observer = new ResizeObserver(update);
    const watch = () => {
      observer.disconnect();
      observer.observe(el);
      for (const child of el.children) observer.observe(child);
      update();
    };
    const mutation = new MutationObserver(watch);
    mutation.observe(el, { childList: true, subtree: true });
    watch();
    return () => {
      mutation.disconnect();
      observer.disconnect();
      row.style.removeProperty('--sidebar-action-width-28661');
    };
  }, []);
  return a.jsx(S.q, { ...props, ref: rail, 'data-sidebar-action-rail': '', 'data-sidebar-actions-visible': props.isVisible || undefined });
}
function isBaseTitle(title){return typeof title==="string"&&/^Base\s*(?:·|:)\s*\S/i.test(title.trim())&&!/ \((?:[2-9]|[1-9]\d+)\)$/.test(title.trim())}function baseForkOptions(items){let fork=items?.find(e=>e.id==="fork"&&e.enabled!==!1);return(fork?.submenu??[]).filter(e=>(e.id==="fork-into-local"||e.id==="fork-into-worktree")&&e.enabled!==!1&&typeof e.onSelect==="function")}async function baseForkRun(getItems,id){let current=baseForkOptions(await getItems());if(current.length===1&&current[0].id===id)return current[0].onSelect()}function baseForkGlyph(){return(0,a.jsxs)("svg",{width:16,height:16,viewBox:"0 0 20 20",fill:"none","aria-hidden":!0,children:[(0,a.jsx)("circle",{cx:5.4165,cy:5,r:1.875,stroke:"currentColor",strokeWidth:1.33}),(0,a.jsx)("circle",{cx:5.4165,cy:15,r:1.875,stroke:"currentColor",strokeWidth:1.33}),(0,a.jsx)("circle",{cx:14.5833,cy:5,r:1.875,stroke:"currentColor",strokeWidth:1.33}),(0,a.jsx)("path",{d:"M5.4165 6.66664V13.3333",stroke:"currentColor",strokeWidth:1.33,strokeLinejoin:"round"}),(0,a.jsx)("path",{d:"M5.41658 12.5V11.6667C5.41658 10.7462 6.16278 10 7.08325 10H12.9166C13.8371 10 14.5833 9.25381 14.5833 8.33333V7.5",stroke:"currentColor",strokeWidth:1.33,strokeLinejoin:"round"})]})}function BaseForkButton({title,conversation,getItems}){let[options,setOptions]=(0,d.useState)([]);(0,d.useEffect)(()=>{let alive=!0;setOptions([]);if(isBaseTitle(title)&&typeof conversation==="string"&&conversation.length>0&&typeof getItems==="function")Promise.resolve().then(()=>getItems()).then(e=>{if(alive)setOptions(baseForkOptions(e))}).catch(()=>{});return()=>{alive=!1}},[title,conversation,getItems]);if(!isBaseTitle(title)||!conversation||options.length===0)return null;if(options.length===1)return(0,a.jsx)(ev.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Fork base chat",onPointerDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();baseForkRun(getItems,options[0].id).catch(()=>{})},children:baseForkGlyph()});return(0,a.jsx)("span",{onPointerDown:e=>e.stopPropagation(),onClick:e=>e.stopPropagation(),onKeyDown:e=>e.stopPropagation(),children:(0,a.jsx)(x.t,{trigger:"click",align:"start",contentWidth:"xs",getItems:async()=>baseForkOptions(await getItems()),children:(0,a.jsx)(ev.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Fork base chat","aria-haspopup":"menu",children:baseForkGlyph()})})})}function baseProjectGroup(assignment,groups,host,localHost){if(host!==localHost||assignment?.projectKind!=="local"||assignment.projectOrigin==="chatgpt"||typeof assignment.projectId!=="string"||!Array.isArray(groups))return null;return groups.find(e=>e.projectKind==="local"&&e.projectId===assignment.projectId&&(!e.isCodexWorktree||!!e.path))??null}function BaseRefreshButton({title,conversation,host,scope}){let assignments=(0,i.Ul)(q.Gm),groups=(0,i.Ul)(n("s6B0").bh),group=baseProjectGroup(assignments?.[conversation],groups,host,G.fI);if(!isBaseTitle(title)||typeof conversation!=="string"||!conversation||!group||typeof window.__projectBasePrepare28661!=="function")return null;return(0,a.jsx)(ev.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!0,"aria-label":"Refresh base",onPointerDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();let current=baseProjectGroup(scope.get(q.Gm)?.[conversation],scope.get(n("s6B0").bh),host,G.fI);if(current&&current.projectId===group.projectId&&typeof window.__projectBasePrepare28661==="function")window.__projectBasePrepare28661(scope,current,current.label,`codex://threads/${encodeURIComponent(conversation)}`,title)},children:(0,a.jsx)(w.aEL,{})})}'''


def changes():
    return {LAYOUT: [{'before': 'eS=(nd||nO)&&!nR&&null==ae&&null==n9&&null==an?null:(0,a.jsx)("div",{className:', 'after': 'eS=(nd||nO)&&!nR&&null==ae&&null==n9&&null==an?null:(0,a.jsx)("div",{"data-sidebar-action-spacer":!0,className:'}], ROW: [
        {'before': 'function eR(e){let t,n,i,l,s,d,c,h=(0,o.c)(33)', 'after': HELPER + 'function eR(e){let t,n,i,l,s,d,c,h=(0,o.c)(33)'},
        {'before': 'tp=(0,o.c)(247)', 'after': 'tp=(0,o.c)(248)'},
        {'before': 'tp[176]!==nM?(tn=', 'after': 'tp[176]!==nM||tp[247]!==t1?(tn='},
        {'before': 'tp[176]=nM,tp[177]=tn', 'after': 'tp[176]=nM,tp[247]=t1,tp[177]=tn'},
        {'before': 'pinAction:nT?{section:()=>nj("context-menu"),copy:()=>(0,E.hx)(r,tL,(0,eu.p)(tk,tL,r))}:void 0',
         'after': 'pinAction:nT?{section:()=>nj("context-menu"),copy:()=>(0,E.hx)(r,tL,(0,eu.p)(tk,tL,r)),baseTitle:t1,baseConversation:r,baseHost:tL,baseScope:tk}:void 0'},
        {'before': 'let L=C?.section?(0,a.jsxs)(a.Fragment,{children:[copyRowButton(C.copy),sectionButton(C.section)]}):null==C?U:null;',
         'after': 'let L=C?.section?(0,a.jsxs)(a.Fragment,{children:[(0,a.jsx)(BaseForkButton,{title:C.baseTitle,conversation:C.baseConversation,getItems:C.section}),(0,a.jsx)(BaseRefreshButton,{title:C.baseTitle,conversation:C.baseConversation,host:C.baseHost,scope:C.baseScope}),copyRowButton(C.copy),sectionButton(C.section)]}):null==C?U:null;'},
        {'before': 'c=(0,a.jsx)(S.q,{className:n,isVisible:y,onPointerLeave:k,actions:s,leadingAction:L,trailingAction:d})', 'after': 'c=(0,a.jsx)(MeasuredSidebarActions,{className:n,isVisible:y,onPointerLeave:k,actions:s,leadingAction:L,trailingAction:d})'},
    ]}
