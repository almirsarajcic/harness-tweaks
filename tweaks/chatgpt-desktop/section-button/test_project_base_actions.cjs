const assert = require('node:assert/strict');
const vm = require('node:vm');
const {execFileSync}=require('node:child_process');
const raw=execFileSync('python3',['-B','-c','import json,project_base_actions as p;print(json.dumps([p.load_project_base_prompt(),p.CLOUD_HELPER,p.changes()]))'],{cwd:__dirname,encoding:'utf8'});
const [prompt,cloud,changes]=JSON.parse(raw);
const local=changes['webview/assets/async/14459.e3d526c839.js'][0].after.split('function tu(e)')[0];
let calls=[];
const native={startNewConversation:(scope,options)=>calls.push({kind:'start',scope,options})};
const scoped={E:(scope,project,options)=>calls.push({kind:'scoped',scope,project,options})};
const modes={Q0:Symbol('surface'),_e:Symbol('codex')};
const context={window:{},G:native,n:id=>id==='sT71'?scoped:id==='Q8aV'?native:id==='qixt'?modes:null};
vm.runInNewContext(local+cloud,context);
const scope={marker:'scope',get:key=>key===modes.Q0?'chat':null},p={projectKind:'local',projectId:'p1',label:'Alpha'};
assert.equal(context.window.__projectBasePrepare28661(scope,p,'Alpha'),true);
assert.equal(calls[0].kind,'scoped');assert.equal(calls[0].scope,scope);assert.equal(calls[0].project,p);
assert.equal(calls[0].options.codexAppMode,'work');assert.equal(calls[0].options.prefillComposerMode,'local');
assert.equal(calls[0].options.freshDraft,true);assert.equal(calls[0].options.selectChat,true);
assert.equal(calls[0].options.prefillPrompt,prompt.replace('{projectName}','Alpha'));
assert.ok(calls[0].options.prefillPrompt.includes('`Conversation setup`'));
assert.ok(calls[0].options.prefillPrompt.includes('`README.md`'));
assert.doesNotMatch(calls[0].options.prefillPrompt,/Base · Alpha · v[0-9]/);
const worktree={projectKind:'local',projectId:'p2',isCodexWorktree:true,path:'/workspace/alpha'};
assert.equal(context.window.__projectBasePrepare28661(scope,worktree,'Alpha','codex://threads/old','Base · Alpha · v2'),true);
assert.equal(calls[1].options.codexAppMode,'work');assert.equal(calls[1].options.prefillComposerMode,'local');assert.equal(calls[1].kind,'start');assert.equal(calls[1].options.activeProject.projectId,'p2');assert.equal(calls[1].options.existingWorkspace.workspaceRoot,'/workspace/alpha');assert.ok(calls[1].options.prefillPrompt.startsWith(prompt.replace('{projectName}','Alpha')));assert.doesNotMatch(calls[1].options.prefillPrompt,/Base · Alpha · v3/);assert.match(calls[1].options.prefillPrompt,/lineage only: codex:\/\/threads\/old/);assert.match(calls[1].options.prefillPrompt,/Do not read or import/);
const codexScope={get:key=>key===modes.Q0?modes._e:null};
assert.equal(context.window.__projectBasePrepare28661(codexScope,p,'Alpha'),true);
assert.equal(calls[2].options.codexAppMode,'codex');assert.equal(calls[2].options.prefillComposerMode,'local');
assert.equal(context.window.__projectBasePrepare28661(scope,{projectKind:'local',projectId:'p3',isCodexWorktree:true},'Bad'),false);
assert.equal(context.window.__projectBasePrepare28661(scope,{projectKind:'remote',projectId:'p4'},'Bad'),false);
assert.equal(context.window.__projectBaseCloudPrepare28661(scope,{gizmo:{id:'cloud-id',display:{name:'Cloud'}}},'Cloud'),true);
assert.equal(calls[3].options.chatGptProjectId,'cloud-id');assert.equal(calls[3].options.codexAppMode,'chat');assert.equal(calls[3].options.freshDraft,true);
assert.equal(context.window.__projectBaseCloudPrepare28661(scope,{gizmo:{}},'Bad'),false);assert.equal(calls.length,4);
assert.equal(changes['webview/assets/async/14459.e3d526c839.js'].length,4);
assert.throws(()=>execFileSync('python3',['-B','-c',"from pathlib import Path;import project_base_actions as p;p.load_project_base_prompt(Path('/nonexistent/base-prompt.md'))"],{cwd:__dirname,stdio:'pipe'}));
const loaderTest = `from pathlib import Path
from tempfile import TemporaryDirectory
import project_base_actions as p
with TemporaryDirectory() as d:
 f=Path(d)/'owner.md'
 f.write_text('## Prepare the project base\\n> First for {projectName}\\n')
 assert p.load_project_base_prompt(f)=='First for {projectName}'
 f.write_text('## Prepare the project base\\n> Changed for {projectName}\\n')
 assert p.load_project_base_prompt(f)=='Changed for {projectName}'
 f.write_text('## Prepare the project base\\n> Missing placeholder\\n')
 try: p.load_project_base_prompt(f)
 except ValueError as e: assert 'placeholder' in str(e)
 else: raise AssertionError('missing placeholder accepted')
`;
execFileSync('python3',['-B','-c',loaderTest],{cwd:__dirname,stdio:'pipe'});
console.log('Project-scoped fresh draft, worktree, cloud identity and unsupported-project checks passed.');
