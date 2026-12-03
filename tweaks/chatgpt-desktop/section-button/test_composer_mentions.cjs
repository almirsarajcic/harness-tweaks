const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const changes = JSON.parse(execFileSync('python3', ['-B','-c', 'import json,composer_mentions;print(json.dumps(composer_mentions.changes()))'], {encoding:'utf8'}));
const all = Object.values(changes).flat();
function replacement(fragment) { const matches = all.filter(x => x.after.includes(fragment)); assert.equal(matches.length, 1, fragment); return matches[0].after; }
const trigger = replacement('harnessAt:').match(/harnessAt:([^,]+),leadingItems/)[1];
const at = ev => Function('ev', `return ${trigger}`)(ev);
assert.equal(at({trigger:'@',source:null}), true);
assert.equal(at({trigger:'+',source:null}), false);
assert.equal(at({trigger:'@',source:{kind:'at-mention-category',category:'files'}}), false);
const sectionCode = replacement('if(e.harnessAt){eM=').match(/if\(e\.harnessAt\)\{(.*?)\}let eF=/)[1];
function filterSections(enabled, sections, plugins, leading) {
  return Function('e','eM','eD','ew',`if(e.harnessAt){${sectionCode}};return [eM,eD,ew]`)({harnessAt:enabled},sections,plugins,leading);
}
const sections = [{id:'files',items:[{key:'file'}]}, {id:'threads',items:[{key:'thread'}]}, {id:'chatgpt-conversations',items:[{key:'cloud'}]}, {id:'plugins',items:[{key:'installed',harnessInstalled:true},{key:'available',harnessInstalled:false}]}, {id:'agents',items:[{key:'agent'}]}];
const plugins = [{plugin:{installed:true}}, {plugin:{installed:false}}];
let [shown, visiblePlugins, leading] = filterSections(true, sections, plugins, [{key:'upload'}]);
assert.deepEqual(shown.map(x=>x.id), ['threads','plugins']);
assert.deepEqual(shown[1].items.map(x=>x.key), ['installed']);
assert.equal(visiblePlugins.length,1); assert.deepEqual(leading,[]);
assert.equal(filterSections(false, sections, plugins, [{key:'upload'}])[0], sections);
const beforeRanking = replacement('let ed=(ec?.results??[])');
const source = beforeRanking.replace(/^let /,'').replace(/,ep=ec\?\.excludedKeys,em=/, ';let em=') + ';return [ed,em]';
function prefilter(localOnly, known, searched) {
 return Function('ec','es','X','harnessLocal','f','U', `let ${source}`)({results:known},{results:searched},false,localOnly,{fI:'local'},()=>true);
}
const rows = [{kind:'local',hostId:'remote',title:'Book'}, {kind:'chatgpt',hostId:'local',title:'Book'}, {kind:'local',hostId:'local',title:'Book notes'}];
const [known, searched] = prefilter(true, rows, rows);
assert.deepEqual(known.map(x=>x.title), ['Book notes']);
assert.deepEqual(searched.map(x=>x.title), ['Book notes']);
assert.equal(prefilter(false,rows,rows)[0].length,3);
assert.ok(replacement('harnessLocal&&0===Z.length?ed:').includes('e.hostId===f.fI'));
assert.ok(replacement('enabled:null!=F&&(harnessLocal||Z.length>0)'));
const chatGuard = replacement('harnessChatAt=j.ui?').match(/harnessChatAt=(.*?),harnessChatThreads=/)[1];
const chatAt = (ui, blocked) => Function('j','q', `return ${chatGuard}`)({ui},blocked);
assert.equal(chatAt({activation:'typed',trigger:'@',source:null},false),true);
assert.equal(chatAt({activation:'typed',trigger:'@',source:null},true),false);
assert.equal(chatAt({activation:'synthetic',trigger:'+',source:null},false),false);
assert.equal(chatAt({activation:'typed',trigger:'@',source:{kind:'at-mention-category'}},false),false);
const chatRender = replacement('if(harnessChatAt){let installed=');
assert.ok(chatRender.includes('e.id==="plugins"'));
assert.ok(chatRender.includes('e.harnessInstalled===true'));
assert.ok(chatRender.includes('installed.has(e.pluginImpression?.pluginId)'));
assert.ok(chatRender.includes('onAddContext:j.addMention'));
assert.ok(chatRender.includes('onUpdateSelectedMention:j.setSelectedMention'));
assert.ok(chatRender.includes('(0,harnessRankModule.Zg)(sections,eu,[],!1,"chat")'));
console.log('Composer mention filter tests passed');
