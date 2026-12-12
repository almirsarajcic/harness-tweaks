import assert from 'node:assert/strict';

function replace(source, before, after) {
  assert.equal(source.split(before).length, 2, `Unexpected mention factory: ${before}`);
  return source.replace(before, after);
}

export async function replacements(chunk) {
  const menu = await chunk('666398.787a53bc4c.js');
  const core = await chunk('923712.0572ee652e.js');
  let E9M9 = String(menu.E9M9);
  E9M9 = replace(E9M9, 'h[6]!==Y||h[7]!==O||h[8]!==ei||h[9]!==B?(i={excludedThreadReferences:Y,hostId:ei,query:O,roots:B},h[6]=Y,h[7]=O,h[8]=ei,h[9]=B,h[10]=i):i=h[10]', 'i={excludedThreadReferences:Y,hostId:ei,query:O,roots:null!=eu&&null==W&&["new","local"].includes(er.value.kind)?[]:B,localOnly:null!=eu&&null==W&&["new","local"].includes(er.value.kind)}');
  E9M9 = replace(E9M9, 'let{sections:eh,mentionablePlugins:eg}=(0,V.aw)(r),ey=', 'let{sections:eh,mentionablePlugins:eg}=(0,V.aw)(r);if(null!=eu&&null==W&&["new","local"].includes(er.value.kind)){eh=eh.filter(e=>e.id==="threads"||e.id==="plugins").map(e=>e.id==="plugins"?{...e,items:e.items.filter(e=>e.harnessInstalled===true)}:e);eg=eg.filter(e=>e.plugin.installed===true);el=[]}let ey=');
  let URdP = String(core.URdP);
  URdP = replace(URdP, 'key:`plugin:${n.path}`,mentionPath:s.path', 'key:`plugin:${n.path}`,harnessInstalled:t.plugin.installed===true,mentionPath:s.path');
  let KMx9 = String(core.KMx9);
  KMx9 = replace(KMx9, 'searchTitlesOnly:B}=e', 'searchTitlesOnly:B,localOnly:harnessLocal}=e');
  KMx9 = replace(KMx9, 'eo=[...new Set([G,h.fI,...er?.map(W)??[]])],eu=new Set([G,h.fI,...es])', 'eo=harnessLocal?[h.fI]:[...new Set([G,h.fI,...er?.map(W)??[]])],eu=new Set(harnessLocal?[h.fI]:[G,h.fI,...es])');
  KMx9 = replace(KMx9, 'enabled:null!=J&&et.length>0,staleTime:0,gcTime:0});if(null==J)return null;if(0===et.length)return O;', 'enabled:null!=J&&(harnessLocal||et.length>0),staleTime:0,gcTime:0});if(null==J)return null;if(0===et.length&&!harnessLocal)return O;');
  KMx9 = replace(KMx9, 'let eh=eg?.results??[],ey=eg?.excludedKeys,ev=el||null==eg?[]:(ep?.results??[]).filter($)', 'let eh=(eg?.results??[]).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===h.fI),ey=eg?.excludedKeys,ev=(el||null==eg?[]:(ep?.results??[]).filter($)).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===h.fI)');
  KMx9 = replace(KMx9, 'eM=(0,d.N6)({asyncResults:ev,loadedChatSearchResults:eI,limit:eI.length+ev.length,query:et}).filter(e=>"local"===e.kind&&eu.has(e.hostId)', 'eM=(harnessLocal&&0===et.length?eh:(0,d.N6)({asyncResults:ev,loadedChatSearchResults:eI,limit:eI.length+ev.length,query:et})).filter(e=>"local"===e.kind&&eu.has(e.hostId)&&(!harnessLocal||e.hostId===h.fI)');
  return {E9M9, URdP, KMx9};
}
