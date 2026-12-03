"""28661 composer @ menu: local chats and installed plugins only."""
MENU='webview/assets/async/666398.cbb9a6bf44.js'
CORE='webview/assets/async/923712.913b549037.js'
CHAT='webview/assets/async/985457.cd02027d4e.js'
def c(before, after): return {'before':before,'after':after}
def changes():
 return {CHAT:[
 c('var oJ=n("xWQV"),oZ=n("yK38")', 'var harnessThreadsModule=n("KMx9"),harnessRankModule=n("VaJ5"),oJ=n("xWQV"),oZ=n("yK38")'),
 c('let eH=(0,oa.L)(S);R[47]!==eo?', 'let eH=(0,oa.L)(S),harnessChatAt=j.ui?.activation==="typed"&&j.ui?.trigger==="@"&&null==j.ui?.source&&!q,harnessChatThreads=(0,harnessThreadsModule.q)({excludedThreadReferences:[],hostId:eD.fI,query:eu,roots:harnessChatAt?[]:null,localOnly:!0});R[47]!==eo?'),
 c('return R[105]!==ex?.sections?(N=ex?.sections??[]', 'if(harnessChatAt){let installed=new Set(eH.mentionablePlugins.filter(e=>e.plugin.installed===true).map(e=>e.plugin.id)),sections=[...harnessChatThreads?.sections??[],...eH.sections.filter(e=>e.id==="plugins").map(e=>({...e,items:e.items.filter(e=>e.harnessInstalled===true)})),...eB.sections.map(e=>({...e,id:"plugins",items:e.items.filter(e=>installed.has(e.pluginImpression?.pluginId))}))];return(0,i.jsx)(aY.yl,{closeOnNoResults:!0,isHomeMenu:H,keyboardVariant:D?"chatgpt":"default",onAddContext:j.addMention,onRequestClose:j.closeAutocomplete,onUpdateSelectedMention:j.setSelectedMention,placement:$,query:eu,sections:(0,harnessRankModule.Zg)(sections,eu,[],!1,"chat")})}return R[105]!==ex?.sections?(N=ex?.sections??[]'),
 ],MENU:[
 c('typedSitesMentionRef:eK,leadingItems:(0,M.l)(ts,tf,ti),placement:e$,query:ev.query,source:ev.source', 'typedSitesMentionRef:eK,harnessAt:"@"===ev.trigger&&null==ev.source,leadingItems:(0,M.l)(ts,tf,ti),placement:e$,query:ev.query,source:ev.source'),
 c('_[12]!==eh||_[13]!==X||_[14]!==eI||_[15]!==es?(d={excludedThreadReferences:eh,hostId:eI,query:X,roots:es},_[12]=eh,_[13]=X,_[14]=eI,_[15]=es,_[16]=d):d=_[16]', 'd={excludedThreadReferences:eh,hostId:eI,query:X,roots:es,localOnly:e.harnessAt}'),
 c('let{sections:eM,mentionablePlugins:eD}=(0,Q.aw)(p),eF=', 'let{sections:eM,mentionablePlugins:eD}=(0,Q.aw)(p);if(e.harnessAt){eM=eM.filter(e=>e.id==="threads"||e.id==="plugins").map(e=>e.id==="plugins"?{...e,items:e.items.filter(e=>e.harnessInstalled===true)}:e);eD=eD.filter(e=>e.plugin.installed===true);ew=[]}let eF='),
 ],CORE:[
 c('key:`plugin:${i.path}`,mentionPath:l.path', 'key:`plugin:${i.path}`,harnessInstalled:e.plugin.installed===true,mentionPath:l.path'),
 c('{excludedThreadReferences:W,hostId:D,query:K,roots:F,searchTitlesOnly:G}=e', '{excludedThreadReferences:W,hostId:D,query:K,roots:F,searchTitlesOnly:G,localOnly:harnessLocal}=e'),
 c('ei=[...new Set([D,f.fI,...en?.map($)??[]])],el=new Set([D,f.fI,...et])', 'ei=harnessLocal?[f.fI]:[...new Set([D,f.fI,...en?.map($)??[]])],el=new Set(harnessLocal?[f.fI]:[D,f.fI,...et])'),
 c('enabled:null!=F&&Z.length>0,staleTime:0,gcTime:0});if(null==F)return null;if(0===Z.length)return C;', 'enabled:null!=F&&(harnessLocal||Z.length>0),staleTime:0,gcTime:0});if(null==F)return null;if(0===Z.length&&!harnessLocal)return C;'),
 c('let ed=ec?.results??[],ep=ec?.excludedKeys,em=X||null==ec?[]:(es?.results??[]).filter(U)', 'let ed=(ec?.results??[]).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===f.fI),ep=ec?.excludedKeys,em=(X||null==ec?[]:(es?.results??[]).filter(U)).filter(e=>!harnessLocal||e.kind==="local"&&e.hostId===f.fI)'),
 c('ev=(0,u.N6)({asyncResults:em,loadedChatSearchResults:ef,limit:ef.length+em.length,query:Z}).filter(e=>"local"===e.kind&&el.has(e.hostId)', 'ev=(harnessLocal&&0===Z.length?ed:(0,u.N6)({asyncResults:em,loadedChatSearchResults:ef,limit:ef.length+em.length,query:Z})).filter(e=>"local"===e.kind&&el.has(e.hostId)&&(!harnessLocal||e.hostId===f.fI)'),
 ]}
