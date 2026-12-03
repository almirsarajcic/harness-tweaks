/* Build-specific bridge. Stock start, fork, title, assignment and history services own the chats. */
const notifyPreparedChange = () => window.dispatchEvent(new Event('prepared-workflow-changed'));
const preparedWorkflow28661 = prepareWorkflowDemo({
  neutralPrompt: __NEUTRAL_PROMPT__,
  workflowPrompt: __WORKFLOW_PROMPT__,
  storage: createPreparedStorage({ indexedDB: window.indexedDB, legacy: window.localStorage,
    changes: new BroadcastChannel('prepared-conversations-28661'), notifyChange: notifyPreparedChange,
    recordingFixture: window.sectionRecordingFixture }),
  locks: navigator.locks,
  notifyChange: notifyPreparedChange,
  native: {
    localHost: G.fI,
    identity(scope, host) {
      if (host !== G.fI) return null;
      const auth = n('SPnB');
      const account = scope.get(auth.chatGptAuthenticatedAccountId$);
      const user = scope.get(auth.chatGptAuthenticatedUserId$);
      return account && user ? { account, user, host } : null;
    },
    groups: scope => scope.get(n('s6B0').bh) ?? [],
    async assignments() {
      const result = await n('GaA7').appServices.threadProjectAssignments.readMemberships();
      return result.assignments ?? {};
    },
    thread: async (scope, host, id, includeTurns) => (await n('Dgwo').V(scope, host).sendRequest('thread/read', { threadId: id, includeTurns })).thread,
    list: (scope, host, params) => n('Dgwo').V(scope, host).sendRequest('thread/list', params),
    read: async (host, path) => (await n('GaA7').appServices.workspaceFiles.readText({ hostId: host, path })).contents,
    hash: async text => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))), byte => byte.toString(16).padStart(2, '0')).join(''),
    async fork(scope, id, root, boundary, projectId, setupConfiguration) {
      const fork = n('IhcX');
      const manager = n('Dgwo').V(scope, G.fI);
      const execution = await manager.getThreadExecutionState(id, boundary);
      const model = setupConfiguration?.model ?? (execution?.turnConfiguration?.model || execution?.latestModel || undefined);
      const reasoningEffort = setupConfiguration?.reasoningEffort ?? execution?.turnConfiguration?.reasoningEffort ?? execution?.latestReasoningEffort ?? null;
      if (setupConfiguration) {
        let available = false;
        let cursor = null;
        do {
          const page = await manager.sendRequest('model/list', { cursor, limit: 100, includeHidden: false });
          available = page.data.some(item => item.model === model && item.supportedReasoningEfforts.some(option => option.reasoningEffort === reasoningEffort));
          cursor = page.nextCursor;
        } while (cursor && !available);
        if (!available) throw new Error(`${model} with ${reasoningEffort} effort is unavailable for this setup.`);
      }
      const title = n('POe9').D(scope, id, G.fI, await manager.getForkTitleEntries());
      const result = await fork.y(scope, G.fI, { sourceConversationId: id, cwd: root,
        workspaceRoots: [root], lastTurnId: boundary, model, reasoningEffort, projectAssignment: { projectKind: 'local', projectId } });
      fork.s(scope, result);
      await n('kfg4').Ge(scope, { sourceConversationId: id, targetConversationId: result.conversationId });
      if (title) await manager.setThreadTitle(result.conversationId, title, { requireAcknowledgement: true }).catch(() => {});
      if (setupConfiguration) {
        const selected = await manager.getThreadExecutionState(result.conversationId);
        if (selected?.latestModel !== model || selected.latestReasoningEffort !== reasoningEffort) {
          throw new Error(`The fork was created, but its ${model} model and ${reasoningEffort} effort could not be verified.`);
        }
      }
      return result.conversationId;
    },
    title: (scope, host, id, title) => n('Dgwo').V(scope, host).setThreadTitle(id, title, { requireAcknowledgement: true }),
    start: (scope, project, prompt) => window.__preparedStart28661?.(scope, project, prompt),
    navigate: (scope, id, prompt) => prompt ? v.oo(scope, `/local/${id}`, { state: { prefillPrompt: prompt, prefillPromptOnlyIfEmpty: true, focusComposerNonce: Date.now() } }) : v.oo(scope, `/local/${id}`),
    observeUsage(scope, host, id, receive) {
      const manager = n('Dgwo').V(scope, host);
      return manager.subscribe({ type: 'notification', key: { hostId: host }, methods: ['turn/started', 'thread/tokenUsage/updated', 'turn/completed'], listener: ({ method, params }) => {
        if (params.threadId !== id) return;
        if (method === 'turn/started') receive(null, params.turn?.id, 'started');
        else if (method === 'turn/completed') {
          const turnId = params.turn?.id;
          Promise.resolve().then(() => manager.getThreadExecutionState(id, turnId))
            .then(state => receive(state?.turnConfiguration ?? null, turnId, 'completed'))
            .catch(() => receive(null, turnId, 'completed'));
        }
        else receive(params.tokenUsage, params.turnId, 'usage');
      }});
    },
  },
});
window.__preparedWorkflow28661 = preparedWorkflow28661;

function preparedError(scope, error) {
  const message = error instanceof Error ? error.message : 'This prepared conversation action could not be verified.';
  scope.get(n('SGsN').Id).danger(message, { errorAnalytics: { toastId: 'prepared-workflow-demo' } });
}
function preparedAction(scope, callback) {
  return () => Promise.resolve().then(callback).catch(error => preparedError(scope, error));
}
function preparedMenuItem(id, message, onSelect, icon) {
  return { id, message: c.zR({ id, defaultMessage: message }), onSelect, enabled: !!onSelect, icon };
}
function preparedForkMenu(scope, getItems) {
  return a.jsx('span', {
    onPointerDown: event => event.stopPropagation(), onClick: event => event.stopPropagation(), onKeyDown: event => event.stopPropagation(),
    children: a.jsx(x.t, { trigger: 'click', align: 'start', contentWidth: 'sm', getItems: async () => {
      try {
        const items = await getItems();
        if (items.length) return items;
      } catch (error) { preparedError(scope, error); }
      return [preparedMenuItem('prepared-fork-unavailable', 'Fork unavailable for this chat')];
    }, children: a.jsx(ev.$, { color: 'secondary', variant: 'transparent', size: '3xs', uniform: true,
      'aria-label': 'Fork base chat', 'aria-haspopup': 'menu', children: baseForkGlyph() }) }),
  });
}
function usePreparedIdentity(host, id) {
  const auth = n('SPnB');
  const account = i.Ul(auth.chatGptAuthenticatedAccountId$);
  const user = i.Ul(auth.chatGptAuthenticatedUserId$);
  const [, setChange] = d.useState(0);
  d.useEffect(() => {
    const update = () => setChange(value => value + 1);
    window.addEventListener('prepared-workflow-changed', update);
    if (host === G.fI && account && user && id) {
      void preparedWorkflow28661.loadRecords({ account, user, host }).catch(() => {});
    }
    return () => window.removeEventListener('prepared-workflow-changed', update);
  }, [account, user, host, id]);
  return host === G.fI && account && user && id ? { account, user, host } : null;
}
function PreparedForkButton({ title, conversation, getItems, scope, host }) {
  const workflow = preparedWorkflow28661;
  const identity = usePreparedIdentity(host, conversation);
  const assignments = i.Ul(q.Gm);
  const assignment = assignments?.[conversation];
  const record = identity && (workflow.getRecord(identity, conversation) ?? workflow.earlierRecord(identity, conversation));
  const projectBase = record?.kind === 'neutral' && ['earlier', 'registered', 'provisional', 'ready'].includes(record.state);
  const workflowBase = record?.kind === 'workflow' && record.state === 'ready';
  d.useEffect(() => {
    if (!projectBase || !assignment) return;
    try { workflow.baseContext(scope, host, conversation, assignment); }
    catch { /* Stock fork remains available while project data loads. */ }
  }, [projectBase, assignment, record?.root, record?.projectId, scope, host, conversation]);
  if (!projectBase && !workflowBase) return a.jsx(BaseForkButton, { title, conversation, getItems });
  return preparedForkMenu(scope, async () => {
    const stock = await Promise.resolve().then(getItems).then(baseForkOptions).catch(() => []);
    const local = stock.filter(item => item.id === 'fork-into-local');
    const ordinary = local.length === 1 ? [{ ...local[0], icon: local[0].icon ?? a.jsx(w.zYJ, {}),
      message: c.zR({ id: 'prepared.continue', defaultMessage: 'Continue in a new chat' }) }] : stock;
    try {
      const context = workflow.baseContext(scope, host, conversation, scope.get(q.Gm)?.[conversation]);
      if (!context) return ordinary;
      const { record: active, menu } = context;
      const update = preparedMenuItem('prepared-update-context', 'Update prepared context',
        preparedAction(scope, () => workflow.updateContext(scope, host, conversation)), a.jsx(w.aEL, {}));
      if (active.kind === 'workflow' && active.state === 'ready') {
        return [preparedMenuItem('prepared-start-task', `Start ${active.name} task`,
          preparedAction(scope, () => workflow.preparedTask(scope, context.projectId, active.role, conversation)), baseForkGlyph()), update];
      }
      if (!menu) return ordinary;
      const entries = [...ordinary];
      if (menu.state === 'loading') entries.push(preparedMenuItem('prepared-workflows-loading', 'Workflow bases are still loading. Reopen the menu.'));
      if (menu.state === 'unavailable') entries.push(preparedMenuItem('prepared-workflows-unavailable', 'Workflow bases unavailable'));
      const routes = menu.routes ?? [];
      const next = active.nextRole;
      if (active.state === 'ready' && next && routes.some(route => route.role === next.role)) {
        entries.push(preparedMenuItem('prepared-continue-setup', 'Continue setup',
          preparedAction(scope, () => workflow.selectRole(scope, context.projectId, next.role, next.previous)), a.jsx(w.J6i, {})));
      }
      for (const route of routes) {
        entries.push(preparedMenuItem(`prepared-role-${route.role}`, `Prepare ${route.name} base`,
          preparedAction(scope, () => workflow.prepareRoleFromMenu(scope, context.projectId, route.role, active.id)), a.jsx(w.bcN, {})));
      }
      if (active.state === 'ready') entries.push(update);
      return entries;
    } catch (error) {
      preparedError(scope, error);
      return [...ordinary, preparedMenuItem('prepared-workflows-unavailable', 'Workflow bases unavailable')];
    }
  });
}
function PreparedRefreshButton({ title, conversation, host, scope }) {
  const assignments = i.Ul(q.Gm);
  const groups = i.Ul(n('s6B0').bh);
  const identity = usePreparedIdentity(host, conversation);
  const record = identity && preparedWorkflow28661.getRecord(identity, conversation);
  const project = baseProjectGroup(assignments?.[conversation], groups, host, G.fI);
  if (!project || record?.kind === 'task' || (!record && !isBaseTitle(title))) return null;
  return a.jsx(ev.$, { color: 'secondary', variant: 'transparent', size: '3xs', uniform: true, 'aria-label': 'Refresh base',
    onPointerDown: event => event.stopPropagation(), onClick: event => {
      event.stopPropagation();
      preparedAction(scope, () => preparedWorkflow28661.refresh(scope, host, conversation))();
    }, children: a.jsx(w.aEL, {}) });
}
function TrackPreparedConversation({ scope, host, id }) {
  const identity = usePreparedIdentity(host, id);
  const record = identity && preparedWorkflow28661.getRecord(identity, id);
  const pendingUpdate = record?.pendingUpdate?.afterTurn;
  const trackedId = record?.checkedTurn && !pendingUpdate ? null : record?.id;
  d.useEffect(() => {
    if (!trackedId) return;
    let cancelled = false;
    let timer;
    const inspect = async () => {
      const result = await preparedWorkflow28661.evidence(scope, host, trackedId).catch(() => null);
      if (!cancelled && (!result?.checkedTurn || result.pendingUpdate)) timer = setTimeout(inspect, 1800);
    };
    inspect();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [scope, host, trackedId, pendingUpdate]);
  return null;
}
window.__preparedWorkflowViews28661 = { TrackPreparedConversation, preparedError };
