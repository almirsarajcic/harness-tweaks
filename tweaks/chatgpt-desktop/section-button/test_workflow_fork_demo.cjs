const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInThisContext } = require('node:vm');

const create = runInThisContext(`${readFileSync(join(__dirname, 'prepared_workflow_demo.js'), 'utf8')}\nprepareWorkflowDemo`);
const projectName = 'Duplicate label';
const root = '/tmp/Demo Folder/project';
const readme = `${root}/README.md`;
const featureFile = `${root}/feature.md`;
const publishingFile = '/tmp/Demo Folder/shared/publishing workflow.md';
const table = `## Workflow bases

| Base | Setup | Task workflow |
| --- | --- | --- |
| Feature | [Feature](feature.md#setup) | [Feature procedure](feature.md#task) |
| Publishing | [Publishing](<../shared/publishing workflow.md#setup>) | [Publishing](<../shared/publishing workflow.md#task>) |
`;
const featureContent = '# Feature\n\n## Setup\nKeep the feature rule.\n\n## Task\nRead the current issue.\n';
const neutralContent = '# Project\n\n## Conversation setup\nStable rule Alpha.\n\n';
const context = { account: 'one', user: 'user', host: 'local', root, projectId: 'project-a' };

function fixture() {
  const storage = new Map();
  const assignments = {};
  const threads = {};
  const turnWatchers = {};
  let account = 'one';
  let serial = 0;
  let time = 0;
  const pending = [];
  const forks = [];
  const forkConfigurations = [];
  const navigation = [];
  const catalogRequests = [];
  const fileReads = [];
  const files = new Map([[readme, neutralContent + table], [featureFile, featureContent], [publishingFile, featureContent]]);
  const groups = [
    { projectKind: 'local', projectId: 'project-a', path: root, label: projectName },
    { projectKind: 'local', projectId: 'project-b', path: root, label: projectName },
  ];
  const native = {
    localHost: 'local', identity: (_, host) => host === 'local' ? { account, user: 'user', host } : null,
    groups: () => groups, assignments: async () => assignments,
    thread: async (_, host, id) => threads[id],
    list: async (_, host, { archived, cwd }) => {
      catalogRequests.push({ archived, cwd });
      return { data: Object.values(threads).filter(thread => !!thread.archived === archived && (!cwd || thread.cwd === cwd)), nextCursor: null };
    },
    read: async (_, path) => { fileReads.push(path); return files.get(path); },
    hash: async text => createHash('sha256').update(text).digest('hex'),
    start: (_, project, prompt) => { const id = `draft-${++serial}`; pending.push({ id, project, prompt }); return id; },
    title: async (_, host, id, title) => { threads[id].name = title; return true; },
    fork: async (_, id, cwd, boundary, projectId, configuration) => { const turns = threads[id].turns; const count = boundary ? turns.findIndex(turn => turn.id === boundary) + 1 : turns.length; const child = addThread(projectId ?? assignments[id].projectId, { cwd, turns: structuredClone(turns.slice(0,count)), forkedFromId: id }); forks.push([id, child]); forkConfigurations.push(configuration); return child; },
    navigate: (_, id, prompt) => navigation.push({ id, prompt }),
    observeUsage: (_, host, id, receive) => { turnWatchers[id] = receive; return () => delete turnWatchers[id]; },
  };
  const start = () => create({ native,
    neutralPrompt: 'Prepare {projectName} using Conversation setup.',
    workflowPrompt: 'Prepare {baseName} for {projectName}. Read {setupLink}. Task procedure {taskWorkflowLink}.',
    storage: {
      peek: key => storage.get(key) ?? {},
      load: async key => storage.get(key) ?? {},
      update: async (key, update) => {
        const records = update(storage.get(key) ?? {});
        storage.set(key, records);
        return records;
      },
    },
    locks: { request: (_, callback) => callback() }, notifyChange() {}, now: () => ++time,
  });
  function addThread(projectId, values = {}) {
    const id = `thread-${++serial}`;
    assignments[id] = { projectKind: 'local', projectId };
    threads[id] = { id, cwd: root, name: '', turns: [], ...values };
    return id;
  }
  async function submitNew(runtime) {
    const { id, project, prompt } = pending.at(-1);
    const mark = runtime.takeDraft(null, 'local', { projectAssignment: project, input: [{ type: 'text', text: prompt }] }, id);
    assert(mark);
    const child = addThread(project.projectId);
    await runtime.bindDraft(null, mark, child);
    return { id: child, prompt };
  }
  function append(chat, filename, sources = [filename], status = 'ready', missing = []) {
    const id = `turn-${++serial}`;
    turnWatchers[chat.id]?.(null, id, 'started');
    for (const [input, cached, cumulative] of [[1100, 0, 40], [1300, 900, 940]]) {
      turnWatchers[chat.id]?.({ last: { inputTokens: input, cachedInputTokens: cached }, total: { cachedInputTokens: cumulative }, modelContextWindow: 10000 }, id, 'usage');
    }
    threads[chat.id].turns.push({ id, status: 'completed', items: [
      { type: 'userMessage', content: [{ type: 'text', text: chat.prompt }] },
      ...(filename ? [{ type: 'commandExecution', status: 'completed', exitCode: 0, cwd: root, command: `read '${filename}'`, aggregatedOutput: filename === readme
        ? files.get(readme)?.split('## Conversation setup\n')[1]?.split('\n## ')[0]?.trim()
        : filename === featureFile ? createFeatureOutput() : 'Keep the feature rule.' }] : []),
      { type: 'agentMessage', text: `Read stable setup.\nSetup receipt: ${JSON.stringify({ status, sources, missing })}` },
    ] });
  }
  function createFeatureOutput() {
    return files.get(featureFile)?.split('## Setup\n')[1]?.split('\n## ')[0]?.trim();
  }
  return { start, native, files, fileReads, addThread, submitNew, append, threads, assignments, pending, forks, forkConfigurations, navigation,
    catalogRequests, setAccount: value => { account = value; }, advanceTime: ms => { time += ms; } };
}

async function neutral(f, runtime, previous) {
  await runtime.base(null, context.projectId, previous);
  const chat = await f.submitNew(runtime);
  assert.equal((await runtime.evidence(null, 'local', chat.id)).state, 'pending');
  f.append(chat, readme, previous ? [{ path: readme, revision: 'working tree' }] : [readme]);
  const record = await runtime.evidence(null, 'local', chat.id);
  assert.equal(record.state, 'ready');
  return record;
}

async function workflow(f, runtime, role, parent, file) {
  await runtime.prepareRole(null, context.projectId, role, parent);
  const chat = f.navigation.at(-1);
  assert.equal((await runtime.evidence(null, 'local', chat.id)).state, 'draft');
  f.append(chat, file);
  const record = await runtime.evidence(null, 'local', chat.id);
  assert.equal(record.state, 'ready');
  return record;
}

test('declared routes use exact table, angle-bracket links and unambiguous role names', () => {
  const runtime = fixture().start();
  const routes = runtime.parseRoutes(neutralContent + table, readme);
  assert.equal(routes[0].setup.path, featureFile);
  assert.equal(routes[1].setup.path, publishingFile);
  assert.equal(routes[1].task.fragment, 'task');
  assert.deepEqual(runtime.parseRoutes(table.replace('Publishing | [Publishing]', 'feature | [Publishing]'), readme), []);
  assert.deepEqual(runtime.parseRoutes(table.replace('## Workflow bases', '### Workflow bases'), readme), []);
  assert.deepEqual(runtime.parseRoutes(table.replace('feature.md#setup', 'javascript:alert'), readme), []);
});

test('new project and role drafts bind exact native IDs and use separate title versions', async () => {
  const f = fixture();
  const runtime = f.start();
  f.addThread('project-b', { name: `Base · ${projectName} · v40` });
  f.addThread('project-a', { name: `Base · ${projectName} · v2`, archived: true });
  f.addThread('project-a', { name: `Base · ${projectName} · Feature · v5` });
  const baseRecord = await neutral(f, runtime);
  assert.equal(baseRecord.assignedTitle, `Base · ${projectName} · v3`);
  const feature = await workflow(f, runtime, 'feature', baseRecord.id, featureFile);
  const publishing = await workflow(f, runtime, 'publishing', baseRecord.id, publishingFile);
  assert.equal(feature.assignedTitle, `Base · ${projectName} · Feature · v6`);
  assert.equal(publishing.assignedTitle, `Base · ${projectName} · Publishing · v1`);
  assert.equal(feature.parent, baseRecord.id);
  assert.equal(feature.inherited, baseRecord.checkpoint);
  assert.equal(feature.usage.initial, 1100);
  assert.equal(feature.usage.window, 10000);
  assert.equal(feature.usage.cached, 900);
  const launched = f.start();
  const saved = await launched.exactReady(null, context, feature.id, 'workflow');
  assert.equal(saved.thread.cwd, root);
  assert.equal(f.assignments[saved.thread.id].projectId, context.projectId);
  assert.equal(saved.record.parent, baseRecord.id);
  f.files.set(featureFile, featureContent.replace('feature rule', 'new feature rule'));
  const stale = await launched.evidence(null, 'local', feature.id);
  assert.equal(stale.displayState, 'stale');
  assert.equal(stale.state, 'ready');
});

test('Refresh uses the latest verified neutral, with old workflow only linked for lineage', async () => {
  const f = fixture();
  let runtime = f.start();
  const old = await neutral(f, runtime);
  const feature = await workflow(f, runtime, 'feature', old.id, featureFile);
  const newBase = await neutral(f, runtime, old.id);
  assert.equal(newBase.previous, old.id);
  assert.equal(f.threads[newBase.id].turns.length, 1);
  f.threads[old.id].name = `Base · ${projectName} · v99`;
  f.addThread('project-a', { name: `Base · ${projectName} · v100` });
  runtime = f.start();
  const refreshed = await runtime.refresh(null, 'local', feature.id);
  assert.deepEqual(f.forks.at(-1), [newBase.id, refreshed]);
  const draft = f.navigation.at(-1);
  assert(draft.prompt.includes(`codex://threads/${feature.id}`));
  assert.equal(f.threads[refreshed].turns.length, 1);
  assert.deepEqual(f.threads[refreshed].turns, f.threads[newBase.id].turns);
  assert.equal(f.threads[feature.id].turns.length, 2);
});

test('changes, missing routes, ambiguous old bases and missing receipts stop reuse', async () => {
  const f = fixture();
  const runtime = f.start();
  const older = f.addThread('project-a', { name: `Base · ${projectName} · Feature · v4` });
  await assert.rejects(runtime.refresh(null, 'local', older), /no verified base role/);
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature'), /wait for Ready/);
  const baseRecord = await neutral(f, runtime);
  await runtime.prepareRole(null, context.projectId, 'feature', baseRecord.id);
  const provisional = f.navigation.at(-1);
  f.append(provisional, null, [], 'provisional', ['Feature setup unavailable']);
  const unready = await runtime.evidence(null, 'local', provisional.id);
  assert.equal(unready.state, 'provisional');
  assert(unready.gaps.includes('Feature setup unavailable'));
  await assert.rejects(runtime.preparedTask(null, context.projectId, 'feature'), /checkpoint is unavailable/);
  f.files.delete(readme);
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature'), /Restore the project README/);
  f.files.set(readme, neutralContent);
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature'), /no longer declared/);
  f.files.set(readme, neutralContent.replace('Alpha', 'Beta') + table);
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature'), /wait for Ready/);
});

test('fresh and prepared tasks leave unsent requests and isolate the first task turn', async () => {
  const f = fixture();
  const runtime = f.start();
  const baseRecord = await neutral(f, runtime);
  const feature = await workflow(f, runtime, 'feature', baseRecord.id, featureFile);
  await runtime.fresh(null, context.projectId, 'feature');
  const fresh = await f.submitNew(runtime);
  assert.equal(f.threads[fresh.id].turns.length, 0);
  fresh.prompt += 'Read issue A';
  f.append(fresh, '/tmp/issue-a.md');
  const freshEvidence = await runtime.evidence(null, 'local', fresh.id);
  f.append({ id: feature.id, prompt: 'Later unrelated turn' }, '/tmp/later.md');
  const prepared = await runtime.preparedTask(null, context.projectId, 'feature');
  const draft = f.navigation.at(-1);
  assert.equal(prepared, draft.id);
  assert.equal(draft.prompt.split('[Feature procedure]').length, 2);
  assert.equal(f.threads[prepared].turns.length, 2);
  draft.prompt += 'Read issue A';
  f.append(draft, '/tmp/issue-a.md');
  const preparedEvidence = await runtime.evidence(null, 'local', prepared);
  assert.equal(preparedEvidence.parent, feature.id);
  assert.deepEqual(freshEvidence.reads, preparedEvidence.reads);
  assert.equal(preparedEvidence.usage.cached, 900);
  f.setAccount('different');
  assert.equal(await runtime.evidence(null, 'local', prepared), null);
  f.setAccount('one');
  f.assignments[feature.id].projectId = 'project-b';
  await assert.rejects(runtime.preparedTask(null, context.projectId, 'feature'), /checkpoint is unavailable/);
});

test('workflow preparation forwards its selected model and requires evidence of a declared preload', async () => {
  const f = fixture();
  const runtime = f.start();
  const base = await neutral(f, runtime);
  const list = 'https://app.basecamp.com/5023736/buckets/49510476/todolists/10483108312';
  f.files.set(featureFile, featureContent.replace('## Setup\n', `## Setup\nSetup model: \`gpt-6.2-sol\` · \`medium\`\nRequired preload: [Episodes](${list})\n`));
  await runtime.prepareRole(null, context.projectId, 'feature', base.id);
  assert.deepEqual(f.forkConfigurations.at(-1), { model: 'gpt-6.2-sol', reasoningEffort: 'medium' });
  const incomplete = f.navigation.at(-1);
  f.append(incomplete, featureFile, [featureFile, list]);
  const result = await runtime.evidence(null, 'local', incomplete.id);
  assert.equal(result.state, 'provisional');
  assert.deepEqual(result.gaps, ['The required preload Episodes was not confirmed.']);

  await runtime.prepareRole(null, context.projectId, 'feature', base.id);
  const complete = f.navigation.at(-1);
  f.append(complete, featureFile, [featureFile, { url: list }]);
  f.threads[complete.id].turns.at(-1).items.splice(-1, 0, { type: 'mcpToolCall', status: 'completed', arguments: { toDoListId: 10483108312 }, result: 'Fixture tasks and notes' });
  assert.equal((await runtime.evidence(null, 'local', complete.id)).state, 'ready');
});

test('the workflow starter names the next exact title and checks the saved name before Ready', async () => {
  const f = fixture();
  const runtime = f.start();
  const base = await neutral(f, runtime);
  const title = 'Kogen Studio features';
  f.addThread('project-a', { name: `Base · ${title} · v3` });
  f.addThread('project-b', { name: `Base · ${title} · v20` });
  f.files.set(featureFile, featureContent.replace('## Setup\n', `## Setup\nBase title: ${title}\n`));
  await runtime.prepareRole(null, context.projectId, 'feature', base.id);
  const first = f.navigation.at(-1);
  assert.match(first.prompt, /Expected saved title: Base · Kogen Studio features · v4\./);
  await runtime.prepareRole(null, context.projectId, 'feature', base.id);
  assert.match(f.navigation.at(-1).prompt, /Expected saved title: Base · Kogen Studio features · v5\./);
  f.threads[first.id].name = 'A generated title';
  f.append(first, featureFile);
  assert.equal((await runtime.evidence(null, 'local', first.id)).state, 'ready');
  assert.equal(f.threads[first.id].name, `Base · ${title} · v4`);
  const second = f.navigation.at(-1);
  f.native.title = async () => true;
  f.append(second, featureFile);
  const unverified = await runtime.evidence(null, 'local', second.id);
  assert.equal(unverified.state, 'provisional');
  assert.match(unverified.gaps.join('\n'), /Could not verify the saved title “Base · Kogen Studio features · v5”/);
});

test('a Studio document read must match workspace, product, document and body', async () => {
  const f = fixture();
  const runtime = f.start();
  const base = await neutral(f, runtime);
  const url = 'https://app.kogen.studio/workspaces/optimum/projects/studio/documents/studio-project-start-here';
  f.files.set(featureFile, featureContent.replace('## Setup\n', `## Setup\nRequired preload: [Studio Start](${url})\n`));
  const args = { action: 'show', id: 'studio-project-start-here', workspace_id: 'optimum', product_id: 'studio', fields: ['body'] };
  for (const [overrides, expected] of [[{ product_id: 'other' }, 'provisional'], [{ fields: ['title'] }, 'provisional'], [{}, 'ready']]) {
    await runtime.prepareRole(null, context.projectId, 'feature', base.id);
    const draft = f.navigation.at(-1);
    assert(draft.prompt.includes(`Required reads:\n- [Studio Start](<${url}>)`));
    f.append(draft, featureFile, [featureFile, { url, revision: 3 }]);
    f.threads[draft.id].turns.at(-1).items.splice(-1, 0, {
      type: 'mcpToolCall', tool: 'studio_document', status: 'completed', arguments: { ...args, ...overrides },
    });
    assert.equal((await runtime.evidence(null, 'local', draft.id)).state, expected);
  }
});

test('project starters show the exact setup link, title format and declared reads', async () => {
  const f = fixture();
  const runtime = f.start();
  const title = 'Vibe Coding for Adults · Promotional editing';
  f.addThread('project-a', { name: `Base · ${title} · v8`, archived: true });
  f.files.set(readme, (neutralContent + table).replace('## Conversation setup\n',
    `## Conversation setup\nBase title: ${title}\nRequired preload: [Rules](feature.md#setup)\n`));
  await runtime.base(null, context.projectId);
  const draft = await f.submitNew(runtime);
  assert(draft.prompt.includes(`[Conversation setup](<${readme}#conversation-setup>)`));
  assert(draft.prompt.includes(`Saved title format: Base · ${title} · vN.`));
  assert(draft.prompt.includes(`Required reads:\n- [Rules](<${featureFile}#setup>)`));
  f.append(draft, readme, [readme, featureFile]);
  f.threads[draft.id].turns.at(-1).items.splice(-1, 0, {
    type: 'commandExecution', status: 'completed', exitCode: 0, cwd: root, command: "read './feature.md'", aggregatedOutput: 'Keep the feature rule.',
  });
  const record = await runtime.evidence(null, 'local', draft.id);
  assert.equal(record.state, 'ready');
  assert.equal(record.assignedTitle, `Base · ${title} · v9`);
});

test('an explicit context update advances the checkpoint while later chatter stays outside it', async () => {
  const f = fixture();
  const runtime = f.start();
  const base = await neutral(f, runtime);
  const feature = await workflow(f, runtime, 'feature', base.id, featureFile);
  await runtime.updateContext(null, 'local', feature.id);
  const draft = f.navigation.at(-1);
  assert.equal(draft.id, feature.id);
  assert.match(draft.prompt, /Additional sources to load/);
  draft.prompt += 'Read the linked records.';
  f.append(draft, '/tmp/episodes.md');
  const added = f.threads[feature.id].turns.at(-1).id;
  f.append({ id: feature.id, prompt: 'Later unrelated turn' }, '/tmp/later.md');
  const task = await runtime.preparedTask(null, context.projectId, 'feature', feature.id);
  assert.equal(f.threads[task].turns.at(-1).id, added);
  assert.equal(runtime.getOwned(context, feature.id).checkedTurn, added);
  assert.deepEqual(runtime.getOwned(context, feature.id).receipt.sources, [featureFile, '/tmp/episodes.md']);
});

test('one Base opens the latest verified chat or a setup draft', async () => {
  const f = fixture();
  const runtime = f.start();
  await runtime.openProjectBase(null, context.projectId);
  assert.equal(f.pending.length, 1);
  assert.equal(f.navigation.length, 0);
  const ready = await neutral(f, runtime);
  f.catalogRequests.length = 0;
  assert.equal(await runtime.openProjectBase(null, context.projectId), ready.id);
  assert.deepEqual(f.catalogRequests, [{ archived: false, cwd: root }]);
  assert.equal(f.navigation.at(-1).prompt, undefined);
  const child = await workflow(f, runtime, 'feature', ready.id, featureFile);
  assert.equal(await runtime.selectRole(null, context.projectId, 'feature'), child.id);
});

test('a workflow choice validates the latest project checkpoint when selected', async () => {
  const f = fixture();
  const runtime = f.start();
  const source = f.addThread(context.projectId);
  await runtime.prepareRoleFromMenu(null, context.projectId, 'feature', source);
  assert.equal(f.forks.length, 0);
  const draft = await f.submitNew(runtime);
  assert.match(draft.prompt, new RegExp(source));
  f.append(draft, readme);
  const ready = await runtime.evidence(null, 'local', draft.id);
  assert.equal(ready.state, 'ready');
  assert.deepEqual(ready.nextRole, { role: 'feature' });

  const child = await runtime.prepareRoleFromMenu(null, context.projectId, 'feature', source);
  assert.deepEqual(f.forks, [[draft.id, child]]);
  assert.match(f.navigation.at(-1).prompt, /Prepare Feature/);
});

test('project base rows share a nonblocking menu cache, scoped to their exact project', async () => {
  const f = fixture();
  const firstRuntime = f.start();
  const old = await neutral(f, firstRuntime);
  const latest = await neutral(f, firstRuntime, old.id);
  const runtime = f.start();
  await runtime.loadRecords(context);
  const menu = id => runtime.baseContext(null, 'local', id, f.assignments[id])?.menu;
  const original = f.files.get(readme);
  let finishFirstRead;
  f.files.set(readme, new Promise(resolve => { finishFirstRead = resolve; }));
  f.fileReads.length = 0;
  f.catalogRequests.length = 0;
  assert.equal(menu(old.id).state, 'loading');
  assert.equal(menu(latest.id).state, 'loading');
  assert.deepEqual(f.fileReads, [readme]);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(menu(latest.id).state, 'loading');
  finishFirstRead(original);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(menu(old.id).routes.map(route => route.role), ['feature', 'publishing']);
  assert.equal(menu(latest.id).state, 'ready');
  assert.deepEqual(f.fileReads, [readme]);
  assert.deepEqual(f.catalogRequests, []);
  assert.equal(runtime.baseContext(null, 'local', old.id, f.assignments[f.addThread('project-b')]), null);

  f.files.set(readme, neutralContent + table.replace(/^\| Publishing .*\n/m, ''));
  f.advanceTime(15_000);
  assert.equal(menu(old.id).routes.length, 2);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(menu(old.id).routes.map(route => route.role), ['feature']);
  assert.deepEqual(f.fileReads, [readme, readme]);
  f.files.delete(readme);
  f.advanceTime(15_000);
  assert.equal(menu(old.id).state, 'ready');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(menu(old.id).state, 'unavailable');
  assert.deepEqual(menu(old.id).routes, []);
  f.setAccount('two');
  assert.equal(menu(old.id), undefined);
});

test('cached menu choices use the current declared workflow and newest verified base at selection', async () => {
  const f = fixture();
  const runtime = f.start();
  const older = await neutral(f, runtime);
  const menu = () => runtime.baseContext(null, 'local', older.id, f.assignments[older.id]).menu;
  assert.equal(menu().routes.length, 2);
  const latest = await neutral(f, runtime, older.id);
  f.files.set(readme, neutralContent + table.replace(/^\| Publishing .*\n/m, ''));
  assert.equal(menu().routes.length, 2);
  await assert.rejects(runtime.prepareRoleFromMenu(null, context.projectId, 'publishing', older.id), /no longer declared/);
  assert.deepEqual(menu().routes.map(route => route.role), ['feature']);
  assert.equal(f.forks.length, 0);

  const child = await runtime.prepareRoleFromMenu(null, context.projectId, 'feature', older.id);
  assert.deepEqual(f.forks, [[latest.id, child]]);
  f.threads[latest.id].archived = true;
  const fromPrevious = await runtime.prepareRoleFromMenu(null, context.projectId, 'feature', older.id);
  assert.deepEqual(f.forks.at(-1), [older.id, fromPrevious]);
  f.assignments[older.id].projectId = 'project-b';
  await assert.rejects(runtime.prepareRoleFromMenu(null, context.projectId, 'feature', older.id), /moved to another project/);
});

test('earlier bases use exact registered project and folder, and resume guided refresh', async () => {
  const f = fixture();
  const runtime = f.start();
  const oldRoot = '/tmp/Former Project';
  const oldNeutral = f.addThread('project-a', { cwd: oldRoot, name: 'Base · Project · v1' });
  const oldFeature = f.addThread('project-a', { cwd: oldRoot, name: 'Base · Former feature name · v3' });
  const duplicate = f.addThread('project-b', { cwd: oldRoot, name: 'Base · Former feature name · v3' });
  f.files.set(readme, neutralContent + table + `\n## Earlier bases\n\nDesktop project: project-a\n\nPrevious working folder: [Former folder](<${oldRoot}>)\n\n| Role | Chat |\n| --- | --- |\n| Project | [Old neutral](codex://threads/${oldNeutral}) |\n| Feature | [Old Feature](codex://threads/${oldFeature}) |\n| Feature | [Wrong project](codex://threads/${duplicate}) |\n`);
  assert.equal(await runtime.openProjectBase(null, context.projectId), oldNeutral);
  assert.equal(runtime.earlierRecord(context, oldNeutral).state, 'earlier');
  await assert.rejects(runtime.refresh(null, 'local', duplicate), /no verified base role/);
  await runtime.refresh(null, 'local', oldFeature);
  assert.equal(f.forks.length, 0);
  const draft = await f.submitNew(runtime);
  assert.match(draft.prompt, new RegExp(oldNeutral));
  f.append(draft, readme);
  const prepared = await runtime.evidence(null, 'local', draft.id);
  assert.deepEqual(prepared.nextRole, { role: 'feature', previous: oldFeature });
  const child = await runtime.selectRole(null, context.projectId, prepared.nextRole.role, prepared.nextRole.previous);
  assert.deepEqual(f.forks.at(-1), [draft.id, child]);
  assert.match(f.navigation.at(-1).prompt, new RegExp(oldFeature));
  f.append(f.navigation.at(-1), featureFile);
  const finished = await runtime.evidence(null, 'local', child);
  assert.equal(finished.assignedTitle, 'Base · Project · Feature · v4');
  assert.equal(finished.state, 'ready');
  assert.equal(f.threads[oldFeature].cwd, oldRoot);
});

test('workflow preparation forks a registered current project base through its completed setup', async () => {
  const f = fixture();
  const runtime = f.start();
  const current = f.addThread('project-a', { name: 'Base · Project · v2' });
  const oldWorkflow = f.addThread('project-a', { name: 'Base · Project · Feature · v1' });
  f.append({ id: current, prompt: 'Originally prepare the project.' }, readme, [readme], 'ready', ['Missing context']);
  f.append({ id: current, prompt: 'Load the rest of the durable context.' }, readme);
  const completed = f.threads[current].turns.at(-1);
  f.append({ id: current, prompt: 'Unrelated follow-up.' }, readme);
  f.files.set(readme, neutralContent + table + `\n## Earlier bases\n\nDesktop project: project-a\n\nCurrent project base: [Current project](codex://threads/${current}) at setup turn ${completed.id}\n\n| Role | Chat |\n| --- | --- |\n| Feature | [Former Feature](codex://threads/${oldWorkflow}) |\n`);

  assert.equal(await runtime.openProjectBase(null, context.projectId), current);
  const child = await runtime.prepareRole(null, context.projectId, 'feature', current);
  assert.deepEqual(f.forks, [[current, child]]);
  assert.equal(f.threads[child].cwd, root);
  assert.deepEqual(f.threads[child].turns, f.threads[current].turns.slice(0, 2));
  assert.match(f.navigation.at(-1).prompt, /Prepare Feature/);
  assert.equal(f.pending.length, 0);

  f.append(f.navigation.at(-1), featureFile);
  assert.equal((await runtime.evidence(null, 'local', child)).state, 'ready');
  assert.equal((await runtime.exactReady(null, await runtime.contextFor(null, 'local', context.projectId), child, 'workflow')).record.parent, current);

  f.assignments[current].projectId = 'project-b';
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature', current), /wait for Ready/);
  f.assignments[current].projectId = 'project-a';
  f.threads[current].archived = true;
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature', current), /wait for Ready/);
  f.threads[current].archived = false;
  completed.items.at(-1).text = 'Setup was incomplete.';
  await assert.rejects(runtime.prepareRole(null, context.projectId, 'feature', current), /wait for Ready/);
  assert.equal(f.forks.length, 1);
});
