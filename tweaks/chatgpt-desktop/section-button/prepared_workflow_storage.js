/* Keep the prepared-base registry separate from the app's limited web storage. */
function createPreparedStorage({ indexedDB, legacy, changes, notifyChange, recordingFixture }) {
  const storeName = 'registries';
  const cache = new Map();
  const loading = new Map();
  let connection;

  function database() {
    if (!connection) {
      connection = new Promise((resolve, reject) => {
        const request = indexedDB.open('prepared-conversations-28661', 1);
        request.onupgradeneeded = () => request.result.createObjectStore(storeName);
        request.onsuccess = () => {
          const db = request.result;
          db.onversionchange = () => { db.close(); connection = null; };
          resolve(db);
        };
        request.onerror = () => reject(request.error);
      }).catch(error => {
        connection = null;
        throw error;
      });
    }
    return connection;
  }

  async function transact(key, update) {
    const db = await database();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.get(key);
      let original;
      let records;
      let failure;
      request.onsuccess = () => {
        try {
          original = legacy.getItem(key);
          let stored = request.result;
          const migrate = stored === undefined && original !== null;
          if (migrate) {
            stored = JSON.parse(original);
            if (!stored || typeof stored !== 'object' || Array.isArray(stored)) throw new Error('Invalid registry');
          }
          let existing = stored ?? {};
          const seeds = recordingFixture?.key === key ? recordingFixture.records : null;
          const seedMissing = seeds && Object.keys(seeds).some(id => !Object.hasOwn(existing, id));
          if (seedMissing) existing = { ...seeds, ...existing };
          records = update ? update(existing) : existing;
          if (migrate || update || seedMissing) store.put(records, key);
        } catch (error) {
          failure = error;
          tx.abort();
        }
      };
      tx.onabort = () => reject(failure ?? tx.error);
      tx.oncomplete = () => {
        // Clear only this account's old registry, after its replacement commits.
        if (original !== null) {
          try { if (legacy.getItem(key) === original) legacy.removeItem(key); } catch {}
        }
        cache.set(key, records);
        notifyChange();
        if (update) changes.postMessage(key);
        resolve(records);
      };
    });
  }

  function load(key) {
    if (cache.has(key)) return Promise.resolve(cache.get(key));
    if (loading.has(key)) return loading.get(key);
    const request = transact(key).catch(error => {
      throw new Error('Prepared base records could not be opened. Reopen ChatGPT and try again.', { cause: error });
    }).finally(() => loading.delete(key));
    loading.set(key, request);
    return request;
  }

  changes.addEventListener('message', ({ data: key }) => {
    if (cache.has(key) || loading.has(key)) void transact(key).catch(() => {});
  });

  return {
    peek: key => cache.get(key) ?? {},
    load,
    update: (key, updater) => transact(key, updater).catch(error => {
      throw new Error('The prepared base record could not be saved. Reopen ChatGPT and try again.', { cause: error });
    }),
  };
}
