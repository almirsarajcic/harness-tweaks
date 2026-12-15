import assert from 'node:assert/strict';

function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, `Unexpected mention factory: ${before}`);
  return source.replace(before, after);
}

export async function replacements(chunk) {
  const menu = await chunk('666398.30a3291ec1.js');
  const core = await chunk('342648.a769086001.js');
  let E9M9 = String(menu.E9M9);
  E9M9 = replace(E9M9, 'h[6]!==X||h[7]!==T||h[8]!==ei||h[9]!==B?(i={excludedThreadReferences:X,hostId:ei,query:T,roots:B},h[6]=X,h[7]=T,h[8]=ei,h[9]=B,h[10]=i):i=h[10]', 'i={excludedThreadReferences:X,hostId:ei,query:T,roots:null!=eu&&null==P&&["new","local"].includes(er.value.kind)?[]:B,localOnly:null!=eu&&null==P&&["new","local"].includes(er.value.kind)}');
  E9M9 = replace(E9M9, 'let{sections:eh,mentionablePlugins:eg}=V.a(r),ey=', 'let{sections:eh,mentionablePlugins:eg}=V.a(r);if(null!=eu&&null==P&&["new","local"].includes(er.value.kind)){eh=eh.filter(e=>e.id==="threads"||e.id==="plugins").map(e=>e.id==="plugins"?{...e,items:e.items.filter(e=>e.harnessInstalled===true)}:e);eg=eg.filter(e=>e.plugin.installed===true);ea=[]}let ey=');
  let URdP = String(core.URdP);
  URdP = replace(URdP, 'key:`plugin:${n.path}`,mentionPath:s.path', 'key:`plugin:${n.path}`,harnessInstalled:t.plugin.installed===true,mentionPath:s.path');
  let KMx9 = String(core.KMx9);
  KMx9 = replace(KMx9, 'searchTitlesOnly:Q}=e', 'searchTitlesOnly:Q,localOnly:harnessLocal}=e');
  KMx9 = replace(KMx9, 'ec=[...new Set([Y,h.f,...eu?.map(G)??[]])],ed=new Set([Y,h.f,...eo])', 'ec=harnessLocal?[h.f]:[...new Set([Y,h.f,...eu?.map(G)??[]])],ed=new Set(harnessLocal?[h.f]:[Y,h.f,...eo])');
  KMx9 = replace(KMx9, 'enabled:null!=J&&el.length>0,staleTime:0,gcTime:0});if(null==J)return null;if(0===el.length)return z;', 'enabled:null!=J&&(harnessLocal||el.length>0),staleTime:0,gcTime:0});if(null==J)return null;if(0===el.length&&!harnessLocal)return z;');
  KMx9 = replace(KMx9, 'let ev=eh?.results??[],eb=eh?.excludedKeys,eI=ea||null==eh?[]:(eg?.results??[]).filter(j)', 'let ev=(eh?.results??[]).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===h.f),eb=eh?.excludedKeys,eI=(ea||null==eh?[]:(eg?.results??[]).filter(j)).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===h.f)');
  KMx9 = replace(KMx9, 'eL=d.N({asyncResults:eI,loadedChatSearchResults:eM,limit:eM.length+eI.length,query:el}).filter(e=>"local"===e.kind&&ed.has(e.hostId)', 'eL=(harnessLocal&&0===el.length?ev:d.N({asyncResults:eI,loadedChatSearchResults:eM,limit:eM.length+eI.length,query:el})).filter(e=>"local"===e.kind&&ed.has(e.hostId)&&(!harnessLocal||e.hostId===h.f)');
  return {E9M9, URdP, KMx9};
}
