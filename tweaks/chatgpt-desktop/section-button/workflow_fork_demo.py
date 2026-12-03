"""Prepared conversations on signed 28661, enabled by the prepared-base launchers."""
import json
import re
from pathlib import Path

from base_chat_actions import ROW
from base_title_binding import CREATE
from project_base_actions import CHAT, load_project_base_prompt, prompt_source

COMPOSER = 'webview/assets/async/486887.d08998ca6f.js'
HERE = Path(__file__).parent


def workflow_prompt():
    path = prompt_source()
    text = path.read_text(encoding='utf-8')
    match = re.search(r'(?m)^## Prepare an optional workflow base\s*$([\s\S]*?)(?=^## |\Z)', text)
    quotes = [] if not match else re.findall(r'(?m)^> (.+(?:\n> .+)*)$', match.group(1))
    if len(quotes) != 1:
        raise ValueError(f'Expected one optional workflow base prompt in {path}')
    prompt = re.sub(r'\n> ', '\n', quotes[0]).strip()
    if any(prompt.count('{' + key + '}') != 1 for key in ('baseName', 'projectName', 'setupLink', 'taskWorkflowLink')):
        raise ValueError('Optional workflow base prompt placeholders are invalid')
    return prompt


START = r'''window.__preparedStart28661 = function(scope, project, prompt) {
  (0,n('sT71').E)(scope, project, {freshDraft:true, selectChat:true,
    codexAppMode:scope.get(n('qixt').Q0)===n('qixt')._e?'codex':'work',
    prefillComposerMode:'local', prefillPrompt:prompt});
  return scope.get(n('V3rO').RH, (0,n('yWTM').w9)({entrypoint:'home'}));
};'''


def changes():
    storage = (HERE / 'prepared_workflow_storage.js').read_text(encoding='utf-8')
    core = (HERE / 'prepared_workflow_demo.js').read_text(encoding='utf-8')
    ui = (HERE / 'prepared_workflow_ui.js').read_text(encoding='utf-8')
    ui = ui.replace('__NEUTRAL_PROMPT__', json.dumps(load_project_base_prompt(), ensure_ascii=True))
    ui = ui.replace('__WORKFLOW_PROMPT__', json.dumps(workflow_prompt(), ensure_ascii=True))
    anchor = 'function BaseForkButton({title,conversation,getItems})'
    create = 'let baseMark=baseTitleTake(e,t,r,A);'
    return {
        ROW: [
            {'before': anchor, 'after': storage + '\n' + core + '\n' + ui + '\n' + anchor},
            {'before': '(0,a.jsx)(BaseForkButton,{title:C.baseTitle,conversation:C.baseConversation,getItems:C.section})',
             'after': '(0,a.jsx)(PreparedForkButton,{title:C.baseTitle,conversation:C.baseConversation,getItems:C.section,scope:C.baseScope,host:C.baseHost})'},
            {'before': '(0,a.jsx)(BaseRefreshButton,{title:C.baseTitle,conversation:C.baseConversation,host:C.baseHost,scope:C.baseScope})',
             'after': '(0,a.jsx)(PreparedRefreshButton,{title:C.baseTitle,conversation:C.baseConversation,host:C.baseHost,scope:C.baseScope})'},
        ],
        CHAT: [
            {'before': 'function projectBaseButton({scope,project,label})', 'after': START + 'function projectBaseButton({scope,project,label})'},
            {'before': 'e.stopPropagation();projectBasePrepare(scope,project,label)',
             'after': 'e.stopPropagation();let bridge=window.__preparedWorkflow28661,views=window.__preparedWorkflowViews28661;if(bridge&&!project.isCodexWorktree)bridge.openProjectBase(scope,project.projectId).catch(error=>views.preparedError(scope,error));else projectBasePrepare(scope,project,label)'},
        ],
        CREATE: [
            {'before': create, 'after': 'let bridge=window.__preparedWorkflow28661,prepared=bridge?.takeDraft(e,t,r,A);if(prepared){let previous=a;a=async id=>{await previous?.(id);try{await bridge.bindDraft(e,prepared,id)}catch(error){window.__preparedWorkflowViews28661?.preparedError(e,error)}};if(prepared.plan.kind==="neutral")r={...r,skipAutoTitleGeneration:!0}}' + create},
        ],
        COMPOSER: [
            {'before': '(0,a.c)(1373),{atMentionRankingContext:is', 'after': '(0,a.c)(1375),{atMentionRankingContext:is'},
            {'before': 'il[1011]!==a5?(a8={header:ip,layoutState:aG,',
             'after': 'il[1011]!==a5||il[1373]!==sl||il[1374]!==sw.hostId?(a8={header:window.__preparedWorkflowViews28661?(0,o.jsxs)(o.Fragment,{children:[ip,(0,o.jsx)(window.__preparedWorkflowViews28661.TrackPreparedConversation,{scope:lL,host:sw.hostId,id:sl})]}):ip,layoutState:aG,'},
            {'before': 'il[1010]=xG,il[1011]=a5,il[1012]=a8', 'after': 'il[1010]=xG,il[1011]=a5,il[1373]=sl,il[1374]=sw.hostId,il[1012]=a8'},
        ],
    }
