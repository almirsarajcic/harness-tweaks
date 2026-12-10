import argparse
from pathlib import Path

from build import DEFAULT_TOOLS, build, change, selected_tweaks, stock_section_icon
from build_33981 import NEW_CHAT_HELPERS, ROW_HELPERS


HEADER = "f4bd9129093b74535dc213aa4d9b475a15e91645879b3d1a9bfc5fe9048b8b9d"
APP_HEADER = "1a30541b0f9c4cffba1ff828a8473f2eab138110ea0e88fc19a8acfcf3668e8a"
ROW = "webview/assets/async/364303.7687d81fbf.js"
CHAT = "webview/assets/async/949260.10b0246b99.js"
NATIVE_MENU = "webview/assets/async/601050.b4312a8bdf.js"


def chat_row_changes(icon):
    helper = (ROW_HELPERS.replace("tweak33981", "tweak36969")
              .replace("eA.$", "ek.$").replace("x.t", "A.t")
              .replace("C.bxT", "y.bxT").replace("C.ibM", "y.ibM")
              .replace("SECTION_ICON", icon))
    return {ROW: [
        change("function eD(e){let t,n,i,l,s,c,h,g=(0,r.c)(38)",
               helper + "function eD(e){let t,n,i,l,s,c,h,g=(0,r.c)(39)"),
        change("let L=t,[E,B]=(0,d.useState)(null)", "let L=e.tweakRowActions?null:t,[E,B]=(0,d.useState)(null)"),
        change("g[10]!==A?(n=null==C?null:",
               "g[10]!==A||g[38]!==!!e.tweakRowActions?(n=null==C?null:"),
        change("awaitBeforeOpen:p,getItems:C,loading:T,nativeOverlays:j",
               "awaitBeforeOpen:p,getItems:e.tweakRowActions?async()=>tweak36969OrderMenu(await C()):C,loading:T,nativeOverlays:j"),
        change("g[10]=A,g[11]=n)", "g[10]=A,g[38]=!!e.tweakRowActions,g[11]=n)"),
        change("let D=null==L?O:null;return g[27]",
               "let D=e.tweakRowActions?(0,o.jsx)(tweak36969RowActions,{...e.tweakRowActions,more:O}):null==L?O:null;return g[27]"),
        change("tM,tT,tj=(0,r.c)(277)", "tM,tT,tj=(0,r.c)(280)"),
        change("let nV=tm;tj[159]", "let nV=tm,baseTitle36969=tweak36969IsBaseTitle(tH.get(eh.e,t5)??tO?.title??te.titleOverride);tj[159]"),
        change('let t="context-menu"===e&&tO?.parentThreadId==null&&(0,L.n)',
               'let t="context-menu"===e&&(tO?.parentThreadId==null||baseTitle36969)&&(0,L.n)'),
        change("tj[185]!==tO?(tp=", "tj[185]!==tO||tj[277]!==baseTitle36969?(tp="),
        change("tj[185]=tO,tj[186]=tp)", "tj[185]=tO,tj[277]=baseTitle36969,tj[186]=tp)"),
        change("nQ=eA&&!tJ;tj[187]", "nQ=eA&&!tJ,inlineActions36969=!tJ&&!tN&&ei===ee.fI;tj[187]"),
        change("tj[202]!==tG?(tf=", "tj[202]!==tG||tj[278]!==inlineActions36969||tj[279]!==baseTitle36969?(tf="),
        change('getMenuItems:ey||tJ?()=>nW("row-actions"):void 0',
               'tweakRowActions:inlineActions36969?{copy:()=>(0,H.hx)(tH,f,ei,(0,ex.p)(tH,ei,f)),getItems:nW,beforeOpen:nV,forkSource:baseTitle36969?f:null}:void 0,'
               'getMenuItems:inlineActions36969?()=>nW("context-menu"):ey||tJ?()=>nW("row-actions"):void 0'),
        change("retainArchiveAction:nQ,onRemoveFromSection:ea", "retainArchiveAction:nQ&&!inlineActions36969,onRemoveFromSection:ea"),
        change("tj[202]=tG,tj[203]=tf)", "tj[202]=tG,tj[278]=inlineActions36969,tj[279]=baseTitle36969,tj[203]=tf)"),
        change("nY=+!!nK+(t7&&ey?1:0)+ +!!nQ", "nY=inlineActions36969?(baseTitle36969?4:3):+!!nK+(t7&&ey?1:0)+ +!!nQ"),
    ]}


def hide_dot_changes():
    helper = (NEW_CHAT_HELPERS.replace("tweak33981", "tweak36969")
              .replace("(0,d.use", "(0,s.use").replace("(0,r.jsx)", "(0,a.jsx)").replace("oJ.x", "b.x"))
    return {CHAT: [
        change("function e7(e){let t,n,i,c,d,h,f,g,v,y=(0,r.c)(35)",
               helper + "function e7(e){let t,n,i,c,d,h,f,g,v,y=(0,r.c)(35)"),
        change('let L=(0,eG.K)(n);(0,m.K)("newTask",L)',
               'let L=(0,eG.K)(n);tweak36969UseNewChat(L);(0,m.K)("newTask",L)'),
        change("y[23]!==O?(f=void 0,y[23]=O,y[24]=f)",
               "y[23]!==O?(f=(0,a.jsx)(tweak36969NewChatHint,{}),y[23]=O,y[24]=f)"),
        change("let K=n,G;if(g[9]!==K",
               'let K=n,G;if(v.id==="builtin:orbit"||v.id.startsWith("builtin:orbit:"))return null;if(g[9]!==K'),
    ]}


def archive_rules(archive, start, entries):
    available = {
        "chat-row-actions": lambda: chat_row_changes(stock_section_icon(archive, start, entries, menu=NATIVE_MENU, jsx="o")),
        "hide-dot-new-chat": hide_dot_changes,
    }
    selected = selected_tweaks(available)
    return {
        path: changes
        for name, contribution in available.items() if name in selected
        for path, changes in contribution().items()
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build an isolated fixture for signed ChatGPT desktop 36969")
    parser.add_argument("source", type=Path, help="stock build 36969 webview.asar")
    parser.add_argument("output", type=Path, help="new fixture archive outside the app bundle")
    arguments = parser.parse_args()
    build(arguments.source.resolve(), arguments.output.resolve(), DEFAULT_TOOLS,
          header=HEADER, archive_rules=archive_rules)
