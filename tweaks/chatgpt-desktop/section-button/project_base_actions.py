"""Build 28661: project-scoped, unsent base preparation drafts."""

import json
import os
import re
from pathlib import Path

PROMPT_SNAPSHOT = Path(__file__).resolve().parent / "prepared-base-starters.md"


def prompt_source():
    override = os.environ.get("CHATGPT_TWEAK_PROMPT_SOURCE")
    if override is not None:
        return Path(override).expanduser()
    owner = Path.home() / "Library/Mobile Documents/com~apple~CloudDocs/Areas/ChatGPT Workflows/workflows/prepared-bases.md"
    return owner if owner.exists() else PROMPT_SNAPSHOT


def load_project_base_prompt(path=None):
    """Read the sole project starter blockquote each time replacements are built."""
    if path is None:
        path = prompt_source()
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise ValueError(f"Cannot read the project base prompt from {path}: {exc}") from exc
    match = re.search(r"(?m)^## Prepare the project base\s*$([\s\S]*?)(?=^## |\Z)", text)
    if not match:
        raise ValueError(f"Project base section missing in {path}")
    quotes = re.findall(r"(?m)^> (.+(?:\n> .+)*)$", match.group(1))
    if len(quotes) != 1:
        raise ValueError(f"Expected one project base prompt blockquote in {path}")
    prompt = re.sub(r"\n> ", "\n", quotes[0]).strip()
    if prompt.count("{projectName}") != 1:
        raise ValueError(f"Expected one {{projectName}} placeholder in {path}")
    return prompt

CHAT = 'webview/assets/async/14459.e3d526c839.js'

# Native scoped start helpers accept a prefilled prompt, while the stock
# worktree shortcut also clears existing composer text. Do not call that clear.
LOCAL_HELPER = r'''function projectBaseButton({scope,project,label}){return(0,a.jsx)(s.$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!1,"aria-label":"Prepare base",title:"Prepare base",className:"opacity-0 group-hover/folder-row:opacity-100 group-focus-within/folder-row:opacity-100",onPointerDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();projectBasePrepare(scope,project,label)},children:"Base"})}function projectBasePrompt(label,previousTitle,source){let name=String(label||"project").trim()||"project",ref=typeof source==="string"&&/^codex:\/\/threads\/[a-zA-Z0-9%-]+$/.test(source)?` Previous base link for lineage only: ${source}. Do not read or import its contents unless I ask.`:"";return __CANONICAL_PROJECT_BASE_PROMPT__.replace("{projectName}",()=>name)+ref}function projectBasePrepare(scope,project,label,source,previousTitle){if(!scope||!project||project.projectKind!=="local"||!project.projectId||project.isCodexWorktree&&!project.path)return!1;let options={freshDraft:!0,selectChat:!0,codexAppMode:scope.get(n("qixt").Q0)===n("qixt")._e?"codex":"work",prefillComposerMode:"local",prefillPrompt:projectBasePrompt(label,previousTitle,source)};if(project.isCodexWorktree)(0,G.startNewConversation)(scope,{...options,activeProject:{projectId:project.projectId,projectKind:"local"},existingWorkspace:{projectId:project.projectId,workspaceRoot:project.path},prefillComposerMode:"local"});else(0,n("sT71").E)(scope,project,options);return!0}window.__projectBasePrepare28661=projectBasePrepare;'''
CLOUD_HELPER = r'''function projectBaseCloudButton({scope,project,label}){return(0,r.jsx)(n("hwkA").$,{color:"secondary",variant:"transparent",size:"3xs",uniform:!1,"aria-label":"Prepare base",title:"Prepare base",onPointerDown:e=>e.stopPropagation(),onClick:e=>{e.stopPropagation();projectBaseCloudPrepare(scope,project,label)},children:"Base"})}function projectBaseCloudPrepare(scope,project,label){let id=project?.gizmo?.id;if(!scope||!id)return!1;let name=String(label||project.gizmo.display?.name||id).trim()||id;(0,n("Q8aV").startNewConversation)(scope,{freshDraft:!0,selectChat:!0,codexAppMode:"chat",chatGptProjectId:id,prefillPrompt:`This conversation is the new reusable project base for ${name}; do not create a separate base chat or artifact. Start with the project’s available brief and current context. Establish the context here and ask for missing inputs. Check the same-project chat catalog for existing base versions and choose an unused title starting at Base · ${name} · v1. Rename THIS conversation using a native chat rename tool only if you can verify it targets this exact conversation; do not rename any other chat. If you cannot verify versions or rename this conversation, explain the limitation and ask me to choose or apply the title; do not claim it was renamed. Do not overwrite, archive, or copy the contents of an earlier base, send messages, or change project files without further instruction.`});return!0}window.__projectBaseCloudPrepare28661=projectBaseCloudPrepare;'''

def changes():
    return {CHAT: [
        {'before': 'function tu(e){var t;let n,s,l,c,d,h,p,g,f,C,y,I,_,E,S,w,j,A,P,N,O,k,M,R,D,U,F=(0,r.c)(138)',
         'after': LOCAL_HELPER.replace('__CANONICAL_PROJECT_BASE_PROMPT__', json.dumps(load_project_base_prompt(), ensure_ascii=True)) + 'function tu(e){var t;let n,s,l,c,d,h,p,g,f,C,y,I,_,E,S,w,j,A,P,N,O,k,M,R,D,U,F=(0,r.c)(138)'},
        {'before': 'label:eA,onPress:tI,projectId:ey,actions:_,selectAction:E,trailingContent:S',
         'after': 'label:eA,onPress:tI,projectId:ey,actions:(0,a.jsxs)("div",{className:"flex items-center",children:[_,!eq&&!to&&K.projectKind==="local"&&K.projectId&&(!K.isCodexWorktree||K.path)?(0,a.jsx)(projectBaseButton,{scope:el,project:K,label:eA}):null]}),selectAction:E,trailingContent:S'},
        {'before': 'function cj(e){var t,n;let a,o,s,u,h,p,m,v,C,y,I,E,S,w,j,A,T,P,O,M,L,R,D,U,G,B,F,K,z,H,W,V,Q,Z,$,q,Y,X,ee,et,en,ea,er,ei,eo,es,el,ec=(0,i.c)(275)',
         'after': CLOUD_HELPER + 'function cj(e){var t,n;let a,o,s,u,h,p,m,v,C,y,I,E,S,w,j,A,T,P,O,M,L,R,D,U,G,B,F,K,z,H,W,V,Q,Z,$,q,Y,X,ee,et,en,ea,er,ei,eo,es,el,ec=(0,i.c)(275)'},
        {'before': 'Y=eX||ef||e0?(0,r.jsx)(oE.BE,{ariaLabel:eJ?tD:tR,onClick:()=>{null!=eL||eJ?t7():nt()},children:(0,r.jsx)(sz.A,{className:"icon-xs"})}):null',
         'after': 'Y=eX||ef||e0?(0,r.jsxs)("span",{className:"flex items-center",children:[(0,r.jsx)(oE.BE,{ariaLabel:eJ?tD:tR,onClick:()=>{null!=eL||eJ?t7():nt()},children:(0,r.jsx)(sz.A,{className:"icon-xs"})}),!eM?(0,r.jsx)(projectBaseCloudButton,{scope:eN,project:eE,label:tL}):null]}):null'},
    ]}
