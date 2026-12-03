/* Prepared conversations for the signed 28661 launchers. */
function prepareWorkflowDemo({ native, neutralPrompt, workflowPrompt, storage, locks, notifyChange, now = Date.now }) {
  const namespace = 'prepared-conversations-28661-v1';
  const pendingDrafts = new Map();
  const openedEarlier = new Map();
  const operations = new Set();
  const observations = new Map();
  const inspecting = new Map();
  const menuConfigs = new Map();
  const menuRefreshMs = 15_000;
  const receiptFormat = '\n\nFinish with one line starting `Setup receipt: ` followed by valid JSON with `status` (`ready` if setup is complete or `provisional` if any essential is missing), `sources` (exact paths or URLs and any revisions actually read), and `missing` (essentials you could not access). Never claim a source you did not open.';
  const fail = message => { throw new Error(message); };
  const localAssignment = (assignment, projectId) => assignment?.projectKind === 'local' &&
    assignment.projectOrigin !== 'chatgpt' && assignment.projectId === projectId;
  const sameAccount = (left, right) => left?.account === right?.account && left?.user === right?.user && left?.host === right?.host;
  const key = context => JSON.stringify([namespace, context.account, context.user, context.host]);
  const menuKey = context => JSON.stringify([key(context), context.projectId, context.root]);
  const records = context => storage.peek(key(context));
  const loadRecords = context => storage.load(key(context));
  const getRecord = (context, id) => records(context)[id] ?? null;
  const write = async (context, id, update) => {
    const entries = await storage.update(key(context), previous => ({ ...previous, [id]: update(previous[id]) }));
    return entries[id];
  };
  const normalize = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const support = item => item.aggregatedOutput ?? item.result ?? item.output ?? null;
  const headingSlug = heading => heading.toLowerCase().replace(/[^\p{L}\p{N}\- _]/gu, '').trim().replace(/\s+/g, '-');
  const threadLink = id => `codex://threads/${encodeURIComponent(id)}`;
  const lineage = id => id ? `\n\nEarlier base for lineage only: ${threadLink(id)}. Leave its transcript unopened.` : '';
  const render = (template, values) => template.replace(/\{(baseName|projectName|setupLink|taskWorkflowLink)\}/g, (_, part) => values[part]);

  function section(text, slug) {
    const lines = text.split(/\r?\n/);
    const headings = lines.map(line => /^(#{1,6}) (.+?) *#* *$/.exec(line));
    const start = headings.findIndex(match => match && headingSlug(match[2]) === slug);
    if (start < 0 || headings.filter(match => match && headingSlug(match[2]) === slug).length !== 1) return null;
    const end = headings.findIndex((match, index) => index > start && match && match[1].length <= headings[start][1].length);
    return lines.slice(start + 1, end < 0 ? lines.length : end).join('\n').trim();
  }

  function parseLink(markdown, readme) {
    const match = /^\[([^\]\n]+)\]\((?:<([^<>\n]+)>|([^\s)]+))\)$/.exec(markdown);
    if (!match) return null;
    try {
      const base = 'file://' + readme.split('/').map(encodeURIComponent).join('/');
      const target = new URL(match[2] ?? match[3], base);
      if (target.protocol === 'https:' && !target.username && !target.password) {
        return { href: target.href, label: match[1], markdown: `[${match[1]}](<${target.href}>)` };
      }
      if (target.protocol !== 'file:' || target.host || target.search) return null;
      const path = decodeURIComponent(target.pathname);
      if (!path.startsWith('/') || /[<>\n\r\0]/.test(path)) return null;
      const fragment = decodeURIComponent(target.hash.slice(1));
      if (/[<>\n\r\0]/.test(fragment)) return null;
      return { path, fragment, label: match[1], markdown: `[${match[1]}](<${path}${fragment ? `#${fragment}` : ''}>)` };
    } catch { return null; }
  }

  function parseRoutes(text, readme) {
    const block = section(text, 'workflow-bases');
    if (!block || !/^## Workflow bases *$/m.test(text)) return [];
    const lines = block.split(/\r?\n/).filter(line => line.trim());
    const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(cell => cell.trim());
    if (lines.length < 3 || cells(lines[0]).join('|') !== 'Base|Setup|Task workflow') return [];
    const divider = cells(lines[1]);
    if (divider.length !== 3 || divider.some(cell => !/^:?-{3,}:?$/.test(cell))) return [];
    const result = [];
    const seen = new Set();
    for (const line of lines.slice(2)) {
      if (!line.trim().startsWith('|')) break;
      const [name, setupCell, taskCell, extra] = cells(line);
      if (extra !== undefined || !/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,79}$/u.test(name)) return [];
      const role = name.toLowerCase();
      const setup = parseLink(setupCell, readme);
      const task = parseLink(taskCell, readme);
      if (seen.has(role) || !setup || !task) return [];
      seen.add(role);
      result.push({ role, name, setup, task });
    }
    return result;
  }

  function earlierBases(text, readme, routes) {
    if (!text) return null;
    const block = section(text, 'earlier-bases');
    if (!block) return null;
    const lines = block.split(/\r?\n/).filter(line => line.trim());
    const projectId = lines[0]?.match(/^Desktop project: ([a-zA-Z0-9-]+)$/)?.[1];
    const previous = lines[1]?.match(/^Previous working folder: (.+)$/);
    const folder = previous && parseLink(previous[1], readme);
    const name = /^# ([^\n]+)$/m.exec(text)?.[1]?.trim();
    const start = previous ? 2 : 1;
    const currentLine = lines[start]?.startsWith('Current project base: ');
    const current = currentLine && /^Current project base: \[([^\]]+)\]\(codex:\/\/threads\/([a-zA-Z0-9-]+)\) at setup turn ([a-zA-Z0-9-]+)$/.exec(lines[start]);
    const offset = start + Number(!!currentLine);
    if ((currentLine && !current) || lines[offset] !== '| Role | Chat |' || lines[offset + 1] !== '| --- | --- |' ||
        !name || !projectId || (previous && (!folder?.path || folder.fragment))) return null;
    const entries = new Map();
    for (const line of lines.slice(offset + 2)) {
      const row = /^\| ([^|]+?) \| \[([^\]]+)\]\(codex:\/\/threads\/([a-zA-Z0-9-]+)\) \|$/.exec(line);
      if (!row || entries.has(row[3]) || row[3] === current?.[2]) return null;
      const role = row[1].toLowerCase();
      if (role !== 'project' && !routes.some(route => route.role === role)) continue;
      entries.set(row[3], { id: row[3], title: row[2], name: routes.find(route => route.role === role)?.name,
        kind: role === 'project' ? 'neutral' : 'workflow', role: role === 'project' ? undefined : role });
    }
    return { name, projectId, folder: folder?.path.replace(/\/+$/, ''), entries,
      current: current ? { title: current[1], id: current[2], checkedTurn: current[3], kind: 'neutral', state: 'registered' } : null };
  }

  function projectContext(scope, host, projectId) {
    const identity = native.identity(scope, host);
    if (!identity) fail('Sign in to the local desktop profile to use prepared bases.');
    const groups = native.groups(scope).filter(project => project.projectKind === 'local' && project.projectId === projectId);
    if (groups.length !== 1) fail('Select the exact local project before preparing a chat.');
    const project = groups[0];
    const root = project.path?.replace(/\/+$/, '');
    if (!root?.startsWith('/') || !project.label || project.isCodexWorktree) fail('Prepared conversations need a local project folder.');
    return { ...identity, projectId, root, label: project.label, project };
  }

  async function contextFor(scope, host, projectId) {
    const context = projectContext(scope, host, projectId);
    const cacheKey = menuKey(context);
    const cached = menuConfigs.get(cacheKey);
    const [config] = await Promise.all([routeContext(scope, context), loadRecords(context)]);
    assertAccount(scope, context);
    if (menuConfigs.get(cacheKey) === cached) {
      menuConfigs.set(cacheKey, { startedAt: now(), routes: config.routes,
        state: config.text === null ? 'unavailable' : 'ready' });
    }
    const earlier = config.earlier?.projectId === projectId ? config.earlier : null;
    return { ...context, label: earlier?.name ?? context.label, earlier, routes: config.routes };
  }

  function assertAccount(scope, context) {
    if (!sameAccount(context, native.identity(scope, context.host))) fail('The active account changed. Reopen the intended project.');
  }

  async function checkedThread(scope, context, id, includeTurns = true) {
    assertAccount(scope, context);
    const [thread, assignments] = await Promise.all([
      native.thread(scope, context.host, id, includeTurns), native.assignments(),
    ]);
    assertAccount(scope, context);
    return thread?.id === id && thread.cwd === context.root && localAssignment(assignments[id], context.projectId) ? thread : null;
  }

  async function sourceContext(scope, host, id) {
    const assignment = (await native.assignments())[id];
    if (assignment?.projectKind !== 'local' || assignment.projectOrigin === 'chatgpt') return null;
    const context = await contextFor(scope, host, assignment.projectId);
    const thread = await checkedThread(scope, context, id);
    return thread && { context, thread };
  }

  async function read(scope, context, path) {
    assertAccount(scope, context);
    try {
      return (await native.read(context.host, path)) ?? null;
    } catch { return null; }
  }

  async function routeContext(scope, context) {
    const readme = `${context.root}/README.md`;
    const text = await read(scope, context, readme);
    const routes = text ? parseRoutes(text, readme) : [];
    return { readme, text, routes, earlier: earlierBases(text, readme, routes) };
  }

  async function sourceContent(scope, context, locator) {
    if (!locator?.path) return null;
    const text = await read(scope, context, locator.path);
    if (!text) return null;
    return locator.fragment ? section(text, locator.fragment) : text;
  }

  async function sourceRevision(scope, context, locator) {
    const content = await sourceContent(scope, context, locator);
    return content ? native.hash(content) : null;
  }

  function setupPolicy(source, path) {
    const models = [...source.matchAll(/^Setup model:\s*(.*)$/gm)];
    const selected = models[0]?.[1].match(/^`([a-z0-9.-]+)` · `(none|minimal|low|medium|high|xhigh|max|ultra)`$/);
    if (models.length > 1 || (models.length && !selected)) fail('The Setup model declaration is invalid.');
    const titles = [...source.matchAll(/^Base title:[ \t]*(.*)$/gm)];
    const title = titles[0]?.[1].trim();
    const titleLimit = 60 - 'Base ·  · v'.length - 1;
    if (titles.length > 1 || (titles.length && (!title || title.length > titleLimit || / · v\d+$/i.test(title)))) {
      fail('Use one Base title label without the version suffix.');
    }
    const required = [...source.matchAll(/^Required preload:\s*(.*)$/gm)].map(([, link]) => parseLink(link, path));
    if (required.some(link => !link)) fail('A Required preload link is invalid.');
    return { title, configuration: selected ? { model: selected[1], reasoningEffort: selected[2] } : null, required };
  }

  const requiredReadsPrompt = required => required.length
    ? `\n\nRequired reads:\n${required.map(link => `- ${link.markdown}`).join('\n')}`
    : '';

  function turnText(turn, type) {
    return (turn?.items ?? []).filter(item => item.type === type).map(item => {
      if (typeof item.text === 'string') return item.text;
      return (item.content ?? []).filter(part => part.type === 'text').map(part => part.text).join('\n');
    }).join('\n');
  }

  function launchMatch(turn, plan) {
    const text = normalize(turnText(turn, 'userMessage'));
    return text.startsWith(normalize(plan.prompt));
  }

  function turnReads(turn) {
    return (turn?.items ?? []).filter(item =>
      ['commandExecution', 'mcpToolCall', 'dynamicToolCall', 'webSearch'].includes(item.type) &&
      (item.status === 'completed' || item.type === 'webSearch') &&
      (item.exitCode == null || item.exitCode === 0) && item.result?.isError !== true);
  }

  function extractReceipt(turn) {
    const body = turnText(turn, 'agentMessage');
    const match = /(?:^|\n)\s*(?:\*\*)?Setup receipt:\s*(?:\*\*)?\s*`?(\{[^\n]+\})`?/.exec(body);
    if (!match) return null;
    try {
      const receipt = JSON.parse(match[1]);
      const validLine = line => typeof line === 'string' && line.trim() && line.length <= 1000;
      const validList = list => Array.isArray(list) && list.length <= 20 && list.every(validLine);
      if (!['ready', 'provisional'].includes(receipt.status) || !Array.isArray(receipt.sources) || !validList(receipt.missing)) return null;
      const sources = receipt.sources.map(source => {
        if (typeof source === 'string') return source;
        const reference = source?.path ?? source?.url ?? source?.source;
        const revision = typeof source?.revision === 'number' ? String(source.revision) : source?.revision;
        return validLine(reference) ? reference + (validLine(revision) ? ` · ${revision}` : '') : null;
      });
      return validList(sources) ? { ...receipt, sources } : null;
    } catch { return null; }
  }

  function studioDocumentRead(url, item) {
    if (url.hostname !== 'app.kogen.studio' || item.type !== 'mcpToolCall' ||
        !/(?:^|__)studio_document$/.test(item.tool ?? '')) return false;
    const route = /^\/workspaces\/([^/]+)(?:\/projects\/([^/]+))?\/documents\/([^/]+)$/.exec(url.pathname);
    if (!route) return false;
    const [, workspace, product, document] = route;
    const args = item.arguments ?? item.argumentsPreview;
    return args?.action === 'show' && args.workspace_id === workspace && (args.product_id ?? undefined) === product &&
      args.id === document && (!Array.isArray(args.fields) || args.fields.includes('body'));
  }

  function relativePreloadRead(path, item) {
    const cwd = item.cwd?.replace(/\/+$/, '');
    if (!cwd || typeof item.command !== 'string' || !path.startsWith(`${cwd}/`)) return false;
    const relativePath = path.slice(cwd.length + 1);
    const escapedPath = relativePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[\\s'"(])(?:\\./)?${escapedPath}(?=$|[\\s'");|])`).test(item.command);
  }

  function missingPreloads(required, receipt, reads) {
    return required.filter(link => {
      const reference = link.href ?? link.path;
      const reported = receipt?.sources.some(source => source === reference || source.startsWith(`${reference} · `));
      const url = link.href && new URL(link.href);
      const resourceId = url && url.pathname.split('/').at(-1);
      const observed = reads.some(item => {
        const evidence = JSON.stringify([item.command, item.arguments, item.argumentsPreview, item.action, item.url, item.query]);
        return evidence.includes(reference) || (link.path && relativePreloadRead(link.path, item)) ||
          (url && studioDocumentRead(url, item)) || (/^\d+$/.test(resourceId ?? '') &&
          new RegExp(`(^|\\D)${resourceId}(\\D|$)`).test(evidence));
      });
      return !reported || !observed;
    }).map(link => `The required preload ${link.label} was not confirmed.`);
  }

  async function checkpoint(thread, through) {
    const turns = thread.turns ?? [];
    const end = through ? turns.findIndex(turn => turn.id === through) : turns.length - 1;
    if (end < 0) return null;
    const content = turns.slice(0, end + 1).map(turn => [turn.status, turnText(turn, 'userMessage'), turnText(turn, 'agentMessage'), turnReads(turn).map(item => [item.type, support(item)])]);
    return native.hash(JSON.stringify(content));
  }

  const owned = (record, context, id) => record?.id === id && record.projectId === context.projectId && record.root === context.root;
  const getOwned = (context, id) => {
    const record = getRecord(context, id);
    return owned(record, context, id) ? record : null;
  };

  async function catalog(scope, context, archived, cwd) {
    const items = [];
    const seen = new Set();
    let cursor = null;
    do {
      const result = await native.list(scope, context.host, { limit: 100, cursor, archived, modelProviders: null, useStateDbOnly: true,
        ...(cwd ? { cwd } : {}) });
      if (!Array.isArray(result?.data)) fail('The native project chat catalog is unavailable. Try again.');
      items.push(...result.data);
      cursor = result.nextCursor ?? null;
      if (cursor !== null && seen.has(cursor)) fail('The native chat catalog could not be read completely.');
      seen.add(cursor);
    } while (cursor !== null);
    assertAccount(scope, context);
    return items;
  }

  async function listedEarlier(scope, context, active) {
    if (!context.earlier?.entries.size) return [];
    const [chats, assignments] = await Promise.all([active ?? catalog(scope, context, false), native.assignments()]);
    assertAccount(scope, context);
    return chats.flatMap(thread => {
      const entry = context.earlier.entries.get(thread.id);
      if (!entry || !localAssignment(assignments[entry.id], context.projectId)) return [];
      if (thread.cwd !== context.root && (!context.earlier.folder || thread.cwd !== context.earlier.folder)) return [];
      return [{ ...entry, title: thread.name ?? entry.title, createdAt: thread.createdAt, state: 'earlier' }];
    }).sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  }

  function open(scope, context, id) {
    assertAccount(scope, context);
    native.navigate(scope, id);
    return id;
  }

  function earlierRecord(identity, id) {
    return openedEarlier.get(key(identity))?.get(id) ?? null;
  }

  function openRegistered(scope, context, entry) {
    const accountKey = key(context);
    if (!openedEarlier.has(accountKey)) openedEarlier.set(accountKey, new Map());
    openedEarlier.get(accountKey).set(entry.id, { ...entry, projectId: context.projectId, root: context.root });
    notifyChange();
    return open(scope, context, entry.id);
  }

  async function openEarlier(scope, context, id) {
    const earlier = (await listedEarlier(scope, context)).find(item => item.id === id);
    if (!earlier) fail('This earlier base could not be verified in the active project.');
    return openRegistered(scope, context, earlier);
  }

  function menuConfig(scope, context) {
    const cacheKey = menuKey(context);
    const cached = menuConfigs.get(cacheKey);
    const startedAt = now();
    if (cached && startedAt - cached.startedAt < menuRefreshMs) return cached;
    const entry = { ...cached, startedAt, state: cached?.state ?? 'loading' };
    menuConfigs.set(cacheKey, entry);
    // Refresh in the background. An old request cannot replace a newer snapshot.
    void routeContext(scope, context).then(config => {
      if (menuConfigs.get(cacheKey) !== entry) return;
      entry.routes = config.routes;
      entry.state = config.text === null ? 'unavailable' : 'ready';
    }).catch(() => {
      if (menuConfigs.get(cacheKey) !== entry) return;
      entry.routes = [];
      entry.state = 'unavailable';
    });
    return entry;
  }

  function baseContext(scope, host, id, assignment) {
    if (!assignment?.projectId || !localAssignment(assignment, assignment.projectId)) return null;
    const context = projectContext(scope, host, assignment.projectId);
    const record = getOwned(context, id) ?? earlierRecord(context, id);
    if (!owned(record, context, id)) return null;
    const menu = record.kind === 'neutral' ? menuConfig(scope, context) : null;
    return { ...context, record, menu };
  }

  async function openProjectBase(scope, projectId) {
    const context = await contextFor(scope, native.localHost, projectId);
    const ready = await currentProjectBase(scope, context);
    if (ready) return ready.record.state === 'registered' ? openRegistered(scope, context, ready.record) : open(scope, context, ready.record.id);
    const older = (await listedEarlier(scope, context)).find(entry => entry.kind === 'neutral');
    if (older) return openEarlier(scope, context, older.id);
    return base(scope, projectId);
  }

  async function selectRole(scope, projectId, role, previous) {
    const context = await contextFor(scope, native.localHost, projectId);
    const { routes, text } = await routeContext(scope, context);
    if (!text) fail('Restore the project README, then try again.');
    if (!routes.some(item => item.role === role)) fail('This workflow is no longer declared in the project README.');
    const readyRole = previous ? null : await latestReady(scope, context, 'workflow', role);
    if (readyRole) return open(scope, context, readyRole.record.id);
    const parent = await currentProjectBase(scope, context);
    if (parent) return prepareRole(scope, projectId, role, parent.record.id, previous);
    const older = (await listedEarlier(scope, context)).find(entry => entry.kind === 'neutral');
    return base(scope, projectId, older?.id, { role, previous });
  }

  async function prepareRoleFromMenu(scope, projectId, role, projectChat) {
    const context = await contextFor(scope, native.localHost, projectId);
    const assignment = (await native.assignments())[projectChat];
    assertAccount(scope, context);
    if (!localAssignment(assignment, projectId)) fail('This chat moved to another project. Reopen its Fork menu.');
    if (!context.routes.some(route => route.role === role)) fail('This workflow is no longer declared in the project README.');
    const parent = await currentProjectBase(scope, context);
    if (parent) return prepareRole(scope, projectId, role, parent.record.id);
    return base(scope, projectId, projectChat, { role });
  }

  async function latestReady(scope, context, kind, role) {
    const matching = Object.values(records(context)).filter(record => owned(record, context, record.id) &&
      record.kind === kind && record.role === role);
    const reviewed = await Promise.all(matching.map(record => !record.pendingUpdate && (record.state === 'ready' || record.evidenceVersion === 1) ? record :
      evidence(scope, context.host, record.id).catch(() => null)));
    const candidates = reviewed.filter(record => record?.state === 'ready');
    if (!candidates.length) return null;
    const active = new Set((await catalog(scope, context, false, context.root)).map(item => item.id));
    const currentParent = kind === 'workflow' ? await currentProjectBase(scope, context) : null;
    for (const record of candidates.sort((left, right) => right.readyAt - left.readyAt || right.startedAt - left.startedAt)) {
      const thread = active.has(record.id) && await checkedThread(scope, context, record.id);
      if (!thread || !await validCheckpoint(scope, context, record, thread)) continue;
      if (kind === 'workflow' && !inheritsProjectBase(record, currentParent)) continue;
      return { record, thread };
    }
    return null;
  }

  async function validCheckpoint(scope, context, record, thread) {
    return !!record.checkpoint && record.checkpoint === await checkpoint(thread, record.checkedTurn) &&
      record.sourceRevision === await sourceRevision(scope, context, record.source);
  }

  function inheritsProjectBase(record, parent) {
    return !!parent && parent.record.id === record.parent && parent.record.checkpoint === record.inherited;
  }

  async function registeredProjectBase(scope, context) {
    const entry = context.earlier?.current;
    if (!entry || !(await catalog(scope, context, false, context.root)).some(chat => chat.id === entry.id)) return null;
    const thread = await checkedThread(scope, context, entry.id);
    const turn = thread?.turns?.find(turn => turn.id === entry.checkedTurn && turn.status === 'completed');
    const receipt = turn && extractReceipt(turn);
    const readme = `${context.root}/README.md`;
    if (receipt?.status !== 'ready' || receipt.missing.length ||
        !receipt.sources.some(source => source === readme || source.startsWith(`${readme} · `))) return null;
    return { record: { ...entry, checkpoint: await checkpoint(thread, entry.checkedTurn) }, thread };
  }

  async function currentProjectBase(scope, context) {
    return await latestReady(scope, context, 'neutral') ?? await registeredProjectBase(scope, context);
  }

  function blankPlan(context, kind, prompt, attrs = {}) {
    return { kind, prompt, projectId: context.projectId, root: context.root, label: context.label, startedAt: now(), state: 'draft', ...attrs };
  }

  async function neutralPlan(scope, projectId, previous, nextRole) {
    const context = await contextFor(scope, native.localHost, projectId);
    const source = { path: `${context.root}/README.md`, fragment: 'conversation-setup' };
    const content = await sourceContent(scope, context, source);
    const policy = content ? setupPolicy(content, source.path) : { required: [] };
    const baseTitle = policy.title;
    const setup = `\n\nStart at [Conversation setup](<${source.path}#${source.fragment}>).`;
    const title = `\n\nSaved title format: ${baseTitlePrefix(context, { kind: 'neutral', baseTitle })}N. The desktop selects and verifies the version.`;
    const prompt = render(neutralPrompt, { projectName: context.label }) + setup + requiredReadsPrompt(policy.required) + title + lineage(previous) + receiptFormat;
    const revision = content ? await native.hash(content) : null;
    return { context, plan: blankPlan(context, 'neutral', prompt, { source, previous, nextRole, baseTitle, sourceRevision: revision }) };
  }

  async function fresh(scope, projectId, role) {
    const context = await contextFor(scope, native.localHost, projectId);
    const { routes } = await routeContext(scope, context);
    const route = routes.find(item => item.role === role);
    if (!route) fail('This workflow is no longer declared in the project README.');
    const source = route.task;
    const prompt = `Start a fresh ${route.name} task for ${context.label}. Use ${source.markdown} for the procedure. Wait for my exact issue or request if it is missing. Read the current task evidence before proposing work.\n\nExact issue or request: `;
    startFresh(scope, context, blankPlan(context, 'task', prompt, { role, name: route.name, launch: 'fresh', source }));
  }

  function startFresh(scope, context, plan) {
    assertAccount(scope, context);
    const draftId = native.start(scope, context.project, plan.prompt);
    if (!draftId) fail('The native project draft could not be identified.');
    pendingDrafts.set(draftId, { context, plan });
  }

  async function base(scope, projectId, previous, nextRole) {
    const { context, plan } = await neutralPlan(scope, projectId, previous, nextRole);
    startFresh(scope, context, plan);
  }

  function takeDraft(scope, host, params, id) {
    const draft = pendingDrafts.get(id);
    const text = normalize((params?.input ?? []).filter(item => item.type === 'text').map(item => item.text).join('\n'));
    if (!draft || !sameAccount(native.identity(scope, host), draft.context) ||
        !localAssignment(params?.projectAssignment, draft.context.projectId) ||
        !text.startsWith(normalize(draft.plan.prompt))) return null;
    pendingDrafts.delete(id);
    return draft;
  }

  async function bindDraft(scope, draft, id) {
    const { context, plan } = draft;
    // The native create callback runs before its assignment is saved. Bind the
    // acknowledged ID now; the evidence observer checks membership before naming.
    assertAccount(scope, context);
    await write(context, id, () => ({ ...plan, id, inheritedTurns: 0, state: 'pending' }));
    armUsage(scope, context, id);
  }

  async function waitForThread(scope, context, id, includeTurns) {
    for (let attempt = 0; attempt < 12; attempt++) {
      const thread = await checkedThread(scope, context, id, includeTurns).catch(() => null);
      if (thread) return thread;
      await new Promise(resolve => setTimeout(resolve, 160));
    }
    return null;
  }

  function baseTitlePrefix(context, plan) {
    const role = plan.kind === 'workflow' ? normalize(plan.name).slice(0, 23) : '';
    const projectLimit = 60 - 'Base ·  · v'.length - 6 - (role ? role.length + 3 : 0);
    const label = plan.baseTitle ?? `${normalize(context.label).slice(0, projectLimit).trimEnd()}${role ? ` · ${role}` : ''}`;
    return `Base · ${label} · v`;
  }

  async function expectedTitle(scope, context, id, plan) {
    return locks.request(`${key(context)}:titles:${context.projectId}`, async () => {
      const existing = getOwned(context, id);
      const saved = existing?.expectedTitle ?? existing?.assignedTitle;
      if (saved) return saved;
      if (!await checkedThread(scope, context, id, false)) fail('Could not verify the chat selected for naming.');
      const [assignments, active, archived] = await Promise.all([
        native.assignments(), catalog(scope, context, false), catalog(scope, context, true),
      ]);
      const prefix = baseTitlePrefix(context, plan);
      const versionOf = title => typeof title === 'string' && title.startsWith(prefix) && /^[1-9]\d{0,5}$/.test(title.slice(prefix.length)) ? Number(title.slice(prefix.length)) : 0;
      const versions = [...active, ...archived].filter(item => item.id !== id && localAssignment(assignments[item.id], context.projectId)).map(item => {
        const declared = context.earlier?.entries.get(item.id);
        const historical = declared?.kind === plan.kind && declared.role === plan.role ? / · v([1-9]\d{0,5})$/i.exec(item.name ?? declared.title) : null;
        return Math.max(versionOf(item.name), versionOf(getOwned(context, item.id)?.expectedTitle), historical ? Number(historical[1]) : 0);
      });
      const version = Math.max(0, ...versions) + 1;
      const title = prefix + version;
      if (version > 999999 || title.length > 60) fail('The next version exceeds the available base-title length.');
      await write(context, id, record => ({ ...record, expectedTitle: title }));
      return title;
    });
  }

  async function assignTitle(scope, context, id, plan) {
    const title = await expectedTitle(scope, context, id, plan);
    const thread = await checkedThread(scope, context, id, false);
    if (!thread) fail('Could not verify the chat selected for naming.');
    if (thread.name !== title && !await native.title(scope, context.host, id, title)) fail('The app did not acknowledge the title.');
    if ((await checkedThread(scope, context, id, false))?.name !== title) fail('The saved title does not match the expected title.');
    await write(context, id, record => ({ ...record, assignedTitle: title }));
  }

  async function fork(scope, context, parent, plan) {
    const id = parent.record.id;
    const lock = JSON.stringify([key(context), id, plan.kind, plan.role]);
    if (operations.has(lock)) return;
    operations.add(lock);
    try {
      const registered = parent.record.state === 'registered';
      const liveParent = await checkedThread(scope, context, id);
      const valid = liveParent && (registered
        ? parent.record.checkpoint === await checkpoint(liveParent, parent.record.checkedTurn)
        : await validCheckpoint(scope, context, parent.record, liveParent));
      if (!valid) fail('The chosen checkpoint changed. Prepare or refresh the base first.');
      assertAccount(scope, context);
      const boundary = parent.record.checkedTurn;
      const child = await native.fork(scope, id, context.root, boundary, context.projectId, plan.setupConfiguration);
      if (!child || child === id) fail('The native fork did not return a new chat.');
      const thread = await waitForThread(scope, context, child, true);
      if (!thread || await checkpoint(thread) !== parent.record.checkpoint) fail('The fork exists, but its project, working folder or inherited checkpoint could not be verified.');
      if (thread.forkedFromId != null && thread.forkedFromId !== id) fail('The native fork reported a different parent.');
      await write(context, child, () => ({ ...plan, id: child, parent: id, inherited: parent.record.checkpoint, inheritedTurns: thread.turns.length }));
      if (plan.kind === 'workflow') {
        const title = await expectedTitle(scope, context, child, plan);
        plan.prompt += `\n\nExpected saved title: ${title}. The desktop sets and verifies this title.`;
        await write(context, child, record => ({ ...record, prompt: plan.prompt }));
      }
      armUsage(scope, context, child);
      assertAccount(scope, context);
      native.navigate(scope, child, plan.prompt);
      return child;
    } finally { operations.delete(lock); }
  }

  async function prepareRole(scope, projectId, role, requestedParent, previous) {
    const context = await contextFor(scope, native.localHost, projectId);
    const { routes, text } = await routeContext(scope, context);
    if (!text) fail('Restore the project README, then try to prepare this workflow again.');
    const route = routes.find(item => item.role === role);
    if (!route) fail('This workflow is no longer declared in the project README. Check its Workflow bases table.');
    const parent = requestedParent
      ? await exactReady(scope, context, requestedParent, 'neutral') ??
        (context.earlier?.current?.id === requestedParent ? await registeredProjectBase(scope, context) : null)
      : await currentProjectBase(scope, context);
    if (!parent) fail('Prepare or refresh a project base, then send its setup starter and wait for Ready.');
    const source = await sourceContent(scope, context, route.setup);
    if (!source) fail('The declared setup section is unavailable. Check the Setup link in the project README.');
    const setupRevision = await native.hash(source);
    const policy = setupPolicy(source, route.setup.path);
    const prompt = render(workflowPrompt, { baseName: route.name, projectName: context.label, setupLink: route.setup.markdown, taskWorkflowLink: route.task.markdown }) + requiredReadsPrompt(policy.required) + lineage(previous) + receiptFormat;
    return fork(scope, context, parent, blankPlan(context, 'workflow', prompt, { role, name: route.name, source: route.setup,
      sourceRevision: setupRevision, setupConfiguration: policy.configuration, baseTitle: policy.title, previous }));
  }

  async function exactReady(scope, context, id, kind) {
    let record = getOwned(context, id);
    if (record?.pendingUpdate) record = await evidence(scope, context.host, id);
    if (record?.state !== 'ready' || record.kind !== kind) return null;
    const thread = await checkedThread(scope, context, id);
    if (!thread || !await validCheckpoint(scope, context, record, thread)) return null;
    if (kind === 'workflow' && !inheritsProjectBase(record, await currentProjectBase(scope, context))) return null;
    return { record, thread };
  }

  async function preparedTask(scope, projectId, role, requestedParent) {
    const context = await contextFor(scope, native.localHost, projectId);
    const { routes } = await routeContext(scope, context);
    const route = routes.find(item => item.role === role);
    if (!route) fail('The workflow was removed from the current project README.');
    const parent = requestedParent ? await exactReady(scope, context, requestedParent, 'workflow') : await latestReady(scope, context, 'workflow', role);
    if (!parent || parent.record.role !== role) fail(`The selected ${route.name} checkpoint is unavailable. Prepare or refresh the workflow base, or use New chat for a fresh task.`);
    if (parent.record.source.markdown !== route.setup.markdown) fail('The workflow Setup route changed. Refresh the workflow base first.');
    const prompt = `Start a ${route.name} task for ${context.label} using this fork’s prepared context. Follow ${route.task.markdown}. Use the prepared copy when it is already loaded and read the live records it requires. Wait for my exact issue or request if it is missing.\n\nExact issue or request: `;
    return fork(scope, context, parent, blankPlan(context, 'task', prompt, { role, name: route.name, launch: 'prepared', source: route.task }));
  }

  async function refresh(scope, host, id) {
    const assignment = (await native.assignments())[id];
    if (!assignment?.projectId || !localAssignment(assignment, assignment.projectId)) fail('The project of this base could not be verified.');
    const context = await contextFor(scope, host, assignment.projectId);
    const record = getOwned(context, id);
    const registered = context.earlier?.current?.id === id ? context.earlier.current : null;
    const target = (record || registered) && await checkedThread(scope, context, id, false) ? (record ?? registered) :
      (await listedEarlier(scope, context)).find(entry => entry.id === id);
    if (target?.kind === 'workflow') return selectRole(scope, context.projectId, target.role, id);
    if (target?.kind === 'neutral') return base(scope, context.projectId, id);
    fail('This earlier chat has no verified base role. Open the project’s Base button to find its setup.');
  }

  async function updateContext(scope, host, id) {
    const current = await sourceContext(scope, host, id);
    if (!current) fail('The project of this base could not be verified.');
    const { context, thread } = current;
    const record = getOwned(context, id);
    if (!['neutral', 'workflow'].includes(record?.kind) || !await exactReady(scope, context, id, record.kind)) {
      fail('Refresh this base before adding reusable context.');
    }
    const latest = thread.turns.at(-1);
    if (latest.status !== 'completed') fail('Wait for the current turn to finish before updating the base.');
    const prompt = 'Update the reusable context for this base. Read and retain the additional sources I list below. Keep the earlier prepared context and report only the additional sources in this receipt. If I did not specify any additional sources, ask for them and mark the update provisional. Preparation is read-only.' + receiptFormat + '\n\nAdditional sources to load: ';
    await write(context, id, previous => ({ ...previous, pendingUpdate: { afterTurn: latest.id, prompt } }));
    native.navigate(scope, id, prompt);
  }

  async function inspectContextUpdate(context, thread, record) {
    const { afterTurn, prompt } = record.pendingUpdate;
    const index = thread.turns.findIndex(turn => turn.id === afterTurn);
    const turn = index >= 0 ? thread.turns[index + 1] : null;
    if (!turn || ['inProgress', 'pending'].includes(turn.status)) return record;
    const receipt = launchMatch(turn, { prompt }) && extractReceipt(turn);
    const success = turn.status === 'completed' && receipt?.status === 'ready' && !receipt.missing.length &&
      receipt.sources.length > 0 && turnReads(turn).length > 0;
    const digest = success ? await checkpoint(thread, turn.id) : null;
    return write(context, record.id, previous => {
      if (previous.pendingUpdate?.afterTurn !== afterTurn || previous.pendingUpdate.prompt !== prompt) return previous;
      return { ...previous, pendingUpdate: null, ...(digest ? { checkedTurn: turn.id, checkpoint: digest,
        readyAt: turn.completedAtMs ?? now(), receipt: { ...receipt, sources: [...new Set([...previous.receipt.sources, ...receipt.sources])] } } : {}) };
    });
  }

  function armUsage(scope, context, id) {
    if (observations.has(id)) return;
    const watch = { latest: null, stop: null };
    observations.set(id, watch);
    watch.stop = native.observeUsage(scope, context.host, id, (usage, turnId, event) => {
      if (!turnId || !sameAccount(context, native.identity(scope, context.host))) return;
      if (event === 'started') {
        watch.latest = { turnId, samples: [] };
        return;
      }
      if (event === 'completed') {
        watch.configuration = usage;
        setTimeout(() => evidence(scope, context.host, id).catch(() => {}), 350);
        return;
      }
      if (watch.latest?.turnId !== turnId || !usage?.last || !usage.total || !(usage.last.inputTokens > 0)) return;
      const prior = watch.latest.samples.at(-1);
      if (JSON.stringify(prior?.total) === JSON.stringify(usage.total)) return;
      watch.latest.samples.push({ total: usage.total, last: usage.last, window: usage.modelContextWindow });
    });
  }

  function summarizeUsage(id, turnId) {
    const observation = observations.get(id)?.latest;
    if (observation?.turnId !== turnId || !observation.samples.length) return null;
    const first = observation.samples[0];
    const last = observation.samples.at(-1);
    const cached = last.total.cachedInputTokens - first.total.cachedInputTokens + first.last.cachedInputTokens;
    return { initial: first.last.inputTokens, window: first.window, cached: Number.isFinite(cached) && cached >= 0 ? cached : null };
  }

  function evidence(scope, host, id) {
    const pending = inspecting.get(id);
    if (pending) return pending;
    const result = inspectEvidence(scope, host, id).finally(() => inspecting.delete(id));
    inspecting.set(id, result);
    return result;
  }

  async function inspectEvidence(scope, host, id) {
    const identity = native.identity(scope, host);
    if (!identity || !(await loadRecords(identity))[id]) return null;
    const current = await sourceContext(scope, host, id);
    if (!current) return null;
    const { context, thread } = current;
    let record = getOwned(context, id);
    if (!record) return null;
    if (record.state === 'ready') {
      const current = await sourceRevision(scope, context, record.source);
      const parent = record.kind === 'workflow' ? await currentProjectBase(scope, context) : null;
      if (record.kind === 'workflow' && !inheritsProjectBase(record, parent)) {
        return { ...record, pendingUpdate: null, displayState: 'stale', gaps: [parent ? 'A newer project base is ready. Refresh this workflow base to use it.' : 'Prepare the current project base, then refresh this workflow base.'] };
      }
      if (current !== record.sourceRevision) return { ...record, pendingUpdate: null, displayState: 'stale', gaps: ['The setup source changed or is unavailable. Refresh this base before reusing it.'] };
      return record.pendingUpdate ? inspectContextUpdate(context, thread, record) : record;
    }
    if (record.checkedTurn && record.evidenceVersion === 1) return record;
    armUsage(scope, context, id);
    const turn = thread.turns?.[record.inheritedTurns];
    if (!turn) return record;
    if (!turnText(turn, 'userMessage') && ['inProgress', 'pending'].includes(turn.status)) return { ...record, state: 'pending' };
    if (!launchMatch(turn, record)) {
      return write(context, id, previous => ({ ...previous, state: 'provisional', checkedTurn: turn.id, evidenceVersion: 1, gaps: ['This turn did not contain the expected starter.'] }));
    }
    let titleGap;
    if (record.kind !== 'task' && (!record.assignedTitle || thread.name !== record.assignedTitle)) {
      try {
        await assignTitle(scope, context, id, record);
      } catch (error) {
        titleGap = error.message;
      }
      record = getOwned(context, id);
    }
    if (['inProgress', 'pending'].includes(turn.status)) return { ...record, state: 'pending' };
    const reads = turnReads(turn);
    const usage = summarizeUsage(id, turn.id);
    const watcher = observations.get(id);
    watcher?.stop?.();
    observations.delete(id);
    if (record.kind === 'task') {
      return write(context, id, previous => ({ ...previous, state: turn.status === 'completed' ? 'task complete' : 'provisional', checkedTurn: turn.id, evidenceVersion: 1, usage, reads: reads.map(item => normalize(item.command ?? item.tool ?? item.action?.query ?? item.type).slice(0, 200)) }));
    }
    const receipt = extractReceipt(turn);
    const source = await sourceContent(scope, context, record.source);
    const currentRevision = source ? await native.hash(source) : null;
    const filename = record.source?.path?.split('/').at(-1);
    const observedSource = source && filename && reads.some(item => {
      const named = JSON.stringify(item).includes(record.source.path) ||
        (typeof item.command === 'string' && item.cwd === context.root && item.command.includes(filename));
      return named && normalize(support(item)).includes(normalize(source));
    });
    const gaps = [...(receipt?.missing ?? [])];
    if (titleGap || !record.assignedTitle) {
      gaps.push(`Could not verify the saved title${record.expectedTitle ? ` “${record.expectedTitle}”` : ''}. ${titleGap ?? 'Title acknowledgement is unavailable.'}`);
    }
    if (turn.status !== 'completed' || !receipt || receipt.status !== 'ready' || !receipt.sources.length) gaps.push('A completed Ready source receipt is unavailable.');
    if (!observedSource) gaps.push('The declared setup file read could not be confirmed in the native turn.');
    if (!currentRevision || record.sourceRevision !== currentRevision) gaps.push('The declared setup was missing or changed during preparation.');
    if (source) gaps.push(...missingPreloads(setupPolicy(source, record.source.path).required, receipt, reads));
    const ready = gaps.length === 0;
    const digest = ready ? await checkpoint(thread, turn.id) : null;
    return write(context, id, previous => ({ ...previous, state: ready ? 'ready' : 'provisional', readyAt: ready ? (turn.completedAtMs ?? previous.startedAt) : null,
      checkedTurn: turn.id, evidenceVersion: 1, receipt, gaps, configuration: watcher?.configuration ?? null, observedSource: observedSource ? currentRevision : null, checkpoint: digest, usage }));
  }

  return { parseRoutes, section, contextFor, sourceContext, routeContext, getOwned, getRecord, loadRecords, exactReady, latestReady, currentProjectBase, base, refresh,
    fresh, preparedTask, prepareRole, prepareRoleFromMenu, takeDraft, bindDraft, evidence, updateContext, baseContext, listedEarlier, earlierRecord, openEarlier, openProjectBase, selectRole };
}
