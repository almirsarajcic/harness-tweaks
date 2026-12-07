"""Build an isolated sidebar fixture for signed ChatGPT desktop 33981."""

import argparse
from pathlib import Path

from build import DEFAULT_TOOLS, build, change, selected_tweaks, stock_section_icon


HEADER = "c842d87418ce7e6d5e2a1fe0b88bb52a83aa327fc1daf204d10d8d9ccd27e6c7"
APP_HEADER = "0ade8669106b91267c3543ab1619dc04bdda63059e744a1a4c6316333c81ab83"
ROW = "webview/assets/async/134139.5b191c4331.js"
CHAT = "webview/assets/async/938697.dc954367ad.js"
NATIVE_MENU = "webview/assets/async/601050.48e9f4c673.js"


ROW_HELPERS = r'''
function tweak33981OrderMenu(items) {
  const preferred = ["fork", "move-thread-to-project", "move-to-project"];
  const first = preferred.flatMap(id => items.filter(item => item.id === id));
  if (!first.length) return items;
  const rest = items.filter(item => !first.includes(item));
  while (rest[0]?.type === "separator") rest.shift();
  return rest.length ? [...first, {id:"tweak-row-separator",type:"separator"}, ...rest] : first;
}
function tweak33981IsBaseTitle(title) {
  if (typeof title !== "string") return false;
  const name = title.trim();
  return /^Base\s*(?:·|:)\s*\S/i.test(name) && !/ \((?:[2-9]|[1-9]\d+)\)$/.test(name);
}
function tweak33981ForkChoices(items) {
  const group = items?.find(item => item.id === "fork" && item.enabled !== false);
  const choices = group?.submenu ?? items?.filter(item => item.id === "fork-into-local") ?? [];
  return choices.filter(item => item.enabled !== false && typeof item.onSelect === "function");
}
function tweak33981ForkButton({source, getItems, beforeOpen, item}) {
  const [ready, setReady] = (0,d.useState)(null);
  (0,d.useEffect)(() => {
    let current = true;
    Promise.resolve().then(() => getItems("context-menu")).then(items => {
      if (current) setReady(tweak33981ForkChoices(items).length ? {source, getItems} : null);
    }).catch(() => { if (current) setReady(null); });
    return () => { current = false; };
  }, [source, getItems]);
  if (ready?.source !== source || ready.getItems !== getItems) return null;
  const stop = event => event.stopPropagation();
  return (0,o.jsx)("span",{onPointerDown:stop,onClick:stop,onKeyDown:stop,
    children:(0,o.jsx)(x.t,{trigger:"click",align:"start",contentWidth:"xs",
      onBeforeOpen:beforeOpen,
      getItems:async()=>{
        const choices = tweak33981ForkChoices(await getItems("context-menu"));
        return choices.length ? choices : [{
          id:"tweak-fork-unavailable", type:"label",
          message:{id:"tweak.sidebar.forkUnavailable",defaultMessage:"No fork options available"}
        }];
      },
      children:item("Fork base chat",(0,o.jsx)(C.bxT,{}),{"aria-haspopup":"menu"})
    })
  });
}
function tweak33981RowActions({copy, getItems, beforeOpen, forkSource, more}) {
  const stop = event => event.stopPropagation();
  const buttonProps = {color:"secondary",variant:"transparent",size:"3xs",uniform:!0};
  const item = (label, icon, props) => (0,o.jsx)(eA.$,{
    ...buttonProps, "aria-label":label, children:icon, ...props
  });
  return (0,o.jsxs)(o.Fragment,{children:[
    forkSource ? (0,o.jsx)(tweak33981ForkButton,{source:forkSource,getItems,beforeOpen,item},forkSource) : null,
    item("Copy deep link",(0,o.jsx)(C.ibM,{}),{
      onPointerDown:stop, onClick:event=>{stop(event);copy()}
    }),
    (0,o.jsx)("span",{onPointerDown:stop,onClick:stop,onKeyDown:stop,
      children:(0,o.jsx)(x.t,{trigger:"click",align:"start",contentWidth:"xs",
        onBeforeOpen:beforeOpen,
        getItems:async()=>((await getItems("context-menu"))?.find(item=>item.id==="move-to-custom-section")?.submenu??[]),
        children:item("Section",SECTION_ICON,{"aria-haspopup":"menu"})
      })
    }),
    more
  ]});
}
'''


def chat_row_changes(icon):
    helper = ROW_HELPERS.replace("SECTION_ICON", icon)
    return {ROW: [
        change("function eK(e){let t,n,i,l,s,c,h,g=(0,r.c)(38)",
               helper + "function eK(e){let t,n,i,l,s,c,h,g=(0,r.c)(39)"),
        change("let E=t,[L,N]=(0,d.useState)(null)", "let E=e.tweakRowActions?null:t,[L,N]=(0,d.useState)(null)"),
        change('g[10]!==w?(n=null==k?null:', 'g[10]!==w||g[38]!==!!e.tweakRowActions?(n=null==k?null:'),
        change("getItems:k,loading:R,nativeOverlays:P", "getItems:e.tweakRowActions?async()=>tweak33981OrderMenu(await k()):k,loading:R,nativeOverlays:P"),
        change("g[10]=w,g[11]=n)", "g[10]=w,g[38]=!!e.tweakRowActions,g[11]=n)"),
        change("let H=null==E?D:null;",
               "let H=e.tweakRowActions?(0,o.jsx)(tweak33981RowActions,{...e.tweakRowActions,more:D}):null==E?D:null;"),
        change("tj,tR,tP=(0,r.c)(281)", "tj,tR,tP=(0,r.c)(284)"),
        change("let nH=tc;tP[133]",
               "let nH=tc,baseTitle33981=tweak33981IsBaseTitle(tH.get(ev.e,nn)??tq?.title??te.titleOverride);tP[133]"),
        change('let t="context-menu"===e&&tq?.parentThreadId==null&&(0,P.n)',
               'let t="context-menu"===e&&(tq?.parentThreadId==null||baseTitle33981)&&(0,P.n)'),
        change("tP[188]!==tq?(tI=", "tP[188]!==tq||tP[282]!==baseTitle33981?(tI="),
        change("tP[188]=tq,tP[189]=tI)", "tP[188]=tq,tP[282]=baseTitle33981,tP[189]=tI)"),
        change("n$=nY&&!tK&&!tB&&!t4;", "n$=nY&&!tK&&!tB&&!t4,inlineActions33981=!t4&&!tB&&t2===Z.fI;"),
        change("tP[205]!==t5?(tb=", "tP[205]!==t5||tP[281]!==inlineActions33981||tP[283]!==baseTitle33981?(tb="),
        change('getMenuItems:nY||t4?()=>nG("row-actions"):void 0',
               'tweakRowActions:inlineActions33981?{copy:()=>(0,B.hx)(tH,a,t2,(0,ey.p)(tH,t2,a)),getItems:nG,beforeOpen:nX,forkSource:baseTitle33981?a:null}:void 0,'
               'getMenuItems:inlineActions33981?()=>nG("context-menu"):nY||t4?()=>nG("row-actions"):void 0'),
        change("retainArchiveAction:n$,onRemoveFromSection:X", "retainArchiveAction:n$&&!inlineActions33981,onRemoveFromSection:X"),
        change("tP[205]=t5,tP[206]=tb)", "tP[205]=t5,tP[281]=inlineActions33981,tP[283]=baseTitle33981,tP[206]=tb)"),
        change("n5=+!!nJ+(nr&&nY?1:0)+ +!!n$", "n5=inlineActions33981?(baseTitle33981?4:3):+!!nJ+(nr&&nY?1:0)+ +!!n$"),
    ]}


NEW_CHAT_HELPERS = r'''
function tweak33981NewChatHint() {
  const [visible, setVisible] = (0,d.useState)(false);
  (0,d.useEffect)(() => {
    let timer = null;
    const clear = () => {
      clearTimeout(timer);
      timer = null;
      setVisible(false);
    };
    const down = event => {
      if ((event.key === "Meta" || event.metaKey) && timer === null) {
        timer = setTimeout(() => setVisible(true), 500);
      }
    };
    const up = event => {
      if (event.key === "Meta" || !event.metaKey) clear();
    };
    const visibility = () => {
      if (document.hidden) clear();
    };
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", visibility);
      clearTimeout(timer);
    };
  }, []);
  return visible ? (0,r.jsx)("span",{"aria-hidden":true,className:"shrink-0 text-codex-description",
    children:(0,r.jsx)(oJ.x,{keysLabel:"⌘."})}) : null;
}
function tweak33981UseNewChat(openChat) {
  (0,d.useEffect)(() => {
    const onKey = event => {
      if (event.isComposing || event.keyCode === 229 || event.repeat ||
          !event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
          event.code !== "Period" || event.target?.closest?.('[role="dialog"],[role="menu"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      openChat();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [openChat]);
}
'''


def hide_dot_changes():
    return {CHAT: [
        change("function cB(e){let t,n,a,l,s,o,h,f,m,g=(0,i.c)(34)",
               NEW_CHAT_HELPERS + "function cB(e){let t,n,a,l,s,o,h,f,m,g=(0,i.c)(34)"),
        change('let A=(0,er.K)(n);(0,tM.K)("newTask",A)',
               'let A=(0,er.K)(n);tweak33981UseNewChat(A);(0,tM.K)("newTask",A)'),
        change("g[22]!==E?(h=void 0,g[22]=E,g[23]=h)",
               "g[22]!==E?(h=(0,r.jsx)(tweak33981NewChatHint,{}),g[22]=E,g[23]=h)"),
        change("let M=u,N=null==k,L=x&&I;return f[52]!==M",
               'let M=u,N=null==k,L=x&&I;if(m.id==="builtin:orbit"||m.id.startsWith("builtin:orbit:"))return null;return f[52]!==M'),
    ]}


def archive_rules(archive, start, entries):
    available = {
        "chat-row-actions": lambda: chat_row_changes(stock_section_icon(archive, start, entries, menu=NATIVE_MENU, jsx="o")),
        "hide-dot-new-chat": hide_dot_changes,
    }
    selected = selected_tweaks(available)
    rules = {}
    for name, contribution in available.items():
        if name in selected:
            for chunk, changes in contribution().items():
                rules.setdefault(chunk, []).extend(changes)
    return rules


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="stock build 33981 webview.asar")
    parser.add_argument("output", type=Path, help="new fixture archive outside the app bundle")
    arguments = parser.parse_args()
    build(arguments.source.resolve(), arguments.output.resolve(), DEFAULT_TOOLS,
          header=HEADER, archive_rules=archive_rules)
