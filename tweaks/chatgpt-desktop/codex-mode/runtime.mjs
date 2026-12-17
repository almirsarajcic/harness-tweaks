import assert from 'node:assert/strict';
import {resolveChunk} from './chunk-name.mjs';
import {createHash} from 'node:crypto';
import {execFileSync,spawn} from 'node:child_process';
import {once} from 'node:events';
import {open,readlink,realpath} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
const mode=process.argv[2]??'--check';
assert(['--launch','--check','--isolated'].includes(mode));
const isolated=mode==='--isolated';
const root=isolated?await realpath(process.argv[3]):homedir();
const profile=join(root,isolated?'profile':'Library/Application Support/Codex');
const store=join(root,isolated?'store':'.codex');
const bundle=isolated?join(root,'ChatGPT-Tweaks.app'):'/Applications/ChatGPT/ChatGPT-Tweaked.app';
verifySignature();
const version=execFileSync('/usr/bin/plutil',['-extract','CFBundleVersion','raw',bundle+'/Contents/Info.plist'],{encoding:'utf8'}).trim();
function verifySignature(target=bundle){
 execFileSync('/usr/bin/codesign',['--verify','--strict','-R=anchor apple generic and identifier "com.openai.codex" and certificate leaf[subject.OU] = "2DC432GLL2"',target],{stdio:'inherit'});
}
const sha=b=>createHash('sha256').update(b).digest('hex');
const archive=await open(bundle+'/Contents/Resources/webview.asar','r');
async function read(pos,len){
 const buf=Buffer.alloc(len);
 assert.equal((await archive.read(buf,0,len,pos)).bytesRead,len);
 return buf;
}
const pre=await read(0,16);
const header=await read(16,pre.readUInt32LE(12));
const signedIntegrity=JSON.parse(execFileSync('/usr/bin/plutil',['-extract','ElectronAsarIntegrity','json','-o','-',bundle+'/Contents/Info.plist'],{encoding:'utf8'}));
assert.equal(sha(header),signedIntegrity['Resources/webview.asar'].hash,'Signed archive header mismatch');
const assets=JSON.parse(header).files.webview.files.assets.files;
const candidates=Object.keys(assets.async.files).filter(name=>/^832345\.[^.]+\.js$/.test(name));
const legacy={
 'a744d9f51080c6eadbdedccd03a430df0be6eaa3e3cd762eb20a7406de5627bf':{family:'38863',runtimePath:'/assets/348410.46509c92a8.js',sidebarChunk:'925098.bb78be93a0.js',sidebar:'./sidebar.mjs'},
 '5de1ad75a4e5fa3e0f701c4fd41b668dbc9b932e57d2bf66ee4518b57e9148a9':{family:'40556',runtimePath:'/assets/348410.ea3d945f39.js',sidebarChunk:'925098.04bcbc9e79.js',sidebar:'./sidebar-40556.mjs'},
 '4dc5fdda2751417ce98b469b75ca3ee8c93b8aad261350cacc658bbac420951d':{family:'41015',runtimePath:'/assets/348410.bfe3bfaedb.js',sidebarChunk:'276681.9a38b12394.js',sidebar:'./sidebar-41015.mjs'}
};
let config=legacy[sha(header)];
if(!config){
 assert.equal(candidates.length,1,'Expected one compatible sidebar chunk');
 const runtimes=Object.keys(assets).filter(name=>/^348410\.[^.]+\.js$/.test(name));
 assert.equal(runtimes.length,1,'Expected one renderer runtime');
 config={family:'42895',runtimePath:'/assets/'+runtimes[0],sidebarChunk:candidates[0],sidebar:'./sidebar-42895.mjs'};
}
const {family,runtimePath,sidebarChunk,sidebar}=config;
const {transform:transformSidebar}=await import(new URL(sidebar,import.meta.url));
const runtimeItem=assets[runtimePath.split('/').at(-1)];
assert(runtimeItem,'Renderer runtime missing');
assert.equal(sha(await read(8+pre.readUInt32LE(4)+Number(runtimeItem.offset),runtimeItem.size)),runtimeItem.integrity.hash,'Renderer runtime integrity mismatch');
async function chunk(name){
 const item=assets.async.files[resolveChunk(Object.keys(assets.async.files),name)];
 const buf=await read(8+pre.readUInt32LE(4)+Number(item.offset),item.size);
 assert.equal(sha(buf),item.integrity.hash);
 return (await import('data:text/javascript;base64,'+buf.toString('base64'))).__webpack_modules__;
}
const all=await chunk(sidebarChunk);
const id=(family==='41015'||family==='42895')?'szPp':'xefq';
const before=(family==='41015'||family==='42895')?'):o=h[19],h[20]':':s=h[20],h[21]!==E';
const after=family==='42895'?'):o=h[19],tweakMode(b,m,O,k,j.status,x?.returnLocation,o),h[20]':(family==='41015'||family==='42895')?'):o=h[19],tweakMode(b,m,k,O,A.status,x?.returnLocation,o),h[20]':`:s=h[20],(0,d.useEffect)(()=>{if(x==="/"&&m==="work"&&R&&!M&&P.status==="allowed"&&y==null)s("codex")},[x,m,R,M,P.status,y,s]),h[21]!==E`;
const trigger=family==='42895'?'codexAvailable:O,disabled:k,mode:T':(family==='41015'||family==='42895')?'codexAvailable:k,disabled:O,mode:T':'codexAvailable:R,navigationHeading:E,disabled:M,mode:T';
const source=String(all[id]);
for(const marker of [before,trigger])assert.equal(source.split(marker).length,2,marker);
const modeHelper='function tweakMode(b,m,k,O,status,returnLocation,o){(0,d.useEffect)(()=>{if(b==="/"&&m==="work"&&k&&!O&&status==="allowed"&&returnLocation==null)o("codex")},[b,m,k,O,status,returnLocation,o])}';
const modeSource=(family==='41015'||family==='42895')?(()=>{assert.equal(source.split('function v9(e){').length,2,'tweakMode insertion anchor');return source.replace('function v9(e){',modeHelper+'function v9(e){')})():source;
if(family==='41015'||family==='42895')assert.equal(modeSource.split(modeHelper).length,2,'tweakMode helper exact-once');
const factories={[id]:transformSidebar(modeSource.replace(before,after).replace(trigger,trigger.replace(family==='42895'?'disabled:k':family==='41015'?'disabled:O':'disabled:M',family==='42895'?'disabled:k||T==="codex"':family==='41015'?'disabled:O||T==="codex"':'disabled:M||T==="codex"')))};
const modules=(family==='41015'||family==='42895')?['./model-41015.mjs',sidebar,family==='42895'?'./rows-42895.mjs':'./rows-41015.mjs','./mentions-41015.mjs']:['./model.mjs',sidebar,'./rows.mjs','./mentions.mjs'];
for(const name of modules){
 const {replacements}=await import(new URL(name,import.meta.url));
 const added=await replacements(chunk);
 for(const id of Object.keys(added))assert(!Object.hasOwn(factories,id),`Duplicate factory ${id}`);
 Object.assign(factories,added);
}
await archive.close();
new Function(bootstrap(factories));
console.log('Verified signed build',version,'and sidebar factory',sha(factories[id]));
if(mode==='--check')process.exit(0);
function debuggerPipe(app) {
  const input = app.stdio[3];
  const output = app.stdio[4];
  const pending = new Map();
  let nextId = 0;
  let buffer = '';
  let disconnectError;
  function disconnect(error) {
    if (disconnectError) return;
    disconnectError = error;
    for (const complete of pending.values()) complete(undefined, error);
  }
  for (const stream of [input, output]) {
    stream.on('error', disconnect);
    stream.on('close', () => disconnect(new Error('Debugger pipe closed')));
  }
  output.setEncoding('utf8').on('data', data => {
    if (disconnectError) return;
    buffer += data;
    for (let end; (end = buffer.indexOf('\0')) >= 0;) {
      let response;
      try {
        response = JSON.parse(buffer.slice(0, end));
      } catch (error) {
        disconnect(new Error('Invalid response on debugger pipe', { cause: error }));
        return;
      }
      buffer = buffer.slice(end + 1);
      pending.get(response.id)?.(response);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    if (disconnectError) return reject(disconnectError);
    const id = ++nextId;
    const timeout = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`Debugger timed out during ${method}`));
    }, 8000);
    pending.set(id, (response, error) => {
      clearTimeout(timeout);
      pending.delete(id);
      if (error) reject(error);
      else if (response.error) reject(new Error(`${method}: ${response.error.message}`));
      else resolve(response.result);
    });
    input.write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  return { send, isClosed: () => Boolean(disconnectError) };
}

function bootstrap(factories) {
  const definitions = Object.entries(factories).map(([id, source]) =>
    source.startsWith(`${id}(`) ? source : `${JSON.stringify(id)}:(${source})`);
  return `globalThis.localWorkCheck = (async () => {

    const { __webpack_require__: runtime } = await import(${JSON.stringify(runtimePath)});
    const replacements = {${definitions.join(',')}};
    for (const id of Object.keys(replacements)) {
      if (Object.hasOwn(runtime.c,id)) throw new Error('Module already executed: ' + id);
    }
    for (const [id, factory] of Object.entries(replacements)) {
      let value = runtime.m[id] ? factory : undefined;
      Object.defineProperty(runtime.m, id, {
        configurable: true,
        enumerable: true,
        get: () => value,
        set: original => { value = original ? factory : original; },
      });
    }
    return Object.keys(replacements);
  })();
  globalThis.localWorkCheck.catch(() => {});`;
}

async function patchPrimary(send,pause=delay){
 const deadline=Date.now()+30000;
 do{
  const {targetInfos}=await send('Target.getTargets');
  const target=targetInfos.find(t=>t.type==='page'&&!t.openerId&&t.url.split('?')[0]==='app://-/index.html');
  if(target)return patchWindow(send,target,factories,pause);
  await pause(500);
 }while(Date.now()<deadline);
 throw Error('No main ChatGPT window found.');
}
async function patchWindow(send, target, factories,pause) {
  const { sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Page.addScriptToEvaluateOnNewDocument', { source: 'if(window===window.top && location.protocol==="app:" && location.host==="-"){'+bootstrap(factories)+'}'  });
  const deadline=Date.now()+30000;
  while(true){
    const {result}=await call('Runtime.evaluate',{expression:'performance.getEntriesByType("navigation")[0]?.loadEventEnd > 0'});
    if(result.value)break;
    assert(Date.now()<deadline,'Initial document never finished loading');
    await pause(100);
  }
  await call('Page.reload');
  const expression = `globalThis.localWorkCheck?.then(async ids => {
    const { __webpack_require__: runtime } = await import(${JSON.stringify(runtimePath)});
    const expected = ${JSON.stringify(factories)};
    return ids.map(id => ({
      id,
      exactReplacement: !runtime.m[id] || String(runtime.m[id]) === expected[id],
      executed: Object.hasOwn(runtime.c, id),
    }));
  })`;
  let checked;
  for (let attempt = 0; attempt < 50 && !checked; attempt++) {
    await pause(200);
    const reply = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if(reply.exceptionDetails)throw Error('Main window verification failed: '+(reply.exceptionDetails.exception?.description??reply.exceptionDetails.text));
    if(Array.isArray(reply.result?.value))checked=reply.result.value;
  }
  assert(Array.isArray(checked),'Main window did not return a module list.');
  assert.deepEqual(checked.map(item=>item.id),Object.keys(factories));
  assert(checked.every(item => item.exactReplacement), JSON.stringify(checked));
  return call;
}


for(const dir of [profile,store]){
  assert.equal(await realpath(dir),dir);
  if(isolated)assert(![join(homedir(),'.codex'),join(homedir(),'Library/Application Support/Codex')].includes(dir));
}
const lock=await readlink(join(profile,'SingletonLock')).catch(e=>{if(e.code!=='ENOENT')throw e});
if(lock){
  const pid=Number(lock.split('-').at(-1));
  assert(pid>0,'Unknown profile lock');
  try{process.kill(pid,0);throw Error('Profile in use. Quit ChatGPT before launching.')}
  catch(e){if(e.code!=='ESRCH')throw e}
}
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>!k.startsWith('CODEX_')&&!k.startsWith('OPENAI_')));
const app=spawn(bundle+'/Contents/MacOS/ChatGPT',['--user-data-dir='+profile,'--remote-debugging-pipe',...(isolated?['--use-mock-keychain']:[])],{env:{...env,CODEX_HOME:store,CODEX_ELECTRON_USER_DATA_PATH:profile},stdio:['ignore','ignore','inherit','pipe','pipe']});
const exited=once(app,'exit');
let ready=false;
try{
 const {send}=debuggerPipe(app);
 await send('Browser.getVersion');
 const call=await patchPrimary(send);
 ready=true;
 console.log('Codex mode loaded');
 await exited;
}finally{
 if(!ready&&app.exitCode===null&&app.signalCode===null)app.kill('SIGTERM');
}
