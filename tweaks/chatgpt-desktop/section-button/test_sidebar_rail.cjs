// Confirm rail ordering keeps the app's eligible objects and callbacks intact.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const {execFileSync} = require('node:child_process');
const helper = execFileSync('python3',['-B','-c','import sidebar_rail;print(sidebar_rail.HELPER)'],{cwd:__dirname,encoding:'utf8'});
const order = vm.runInNewContext('('+helper+')');
const mk = id => ({id, onSelect(){return id}, isCurrentDestination:true});
const scheduled=mk('scheduled'), plugins=mk('plugins'), images=mk('images'), space=mk('space'), other=mk('other');
let result=order([space,images,other,scheduled],plugins,'space','scheduled','images');
assert.deepEqual(Array.from(result, x=>x.id),['scheduled','plugins','images','other']);
assert.equal(result[0],scheduled);assert.equal(result[1],plugins);assert.equal(result[2],images);assert.equal(result[3],other);
assert.equal(result[1].onSelect(),'plugins');assert.equal(result[2].isCurrentDestination,true);
assert.deepEqual(Array.from(order([space,other],null,'space','scheduled','images'),x=>x.id),['other']);
assert.deepEqual(Array.from(order([plugins,space],plugins,'space','scheduled','images'),x=>x.id),['plugins']);
assert.deepEqual(Array.from(order(undefined,plugins,'space','scheduled','images',images),x=>x.id),['plugins']);
assert.deepEqual(Array.from(order([scheduled],plugins,'space','scheduled','images',images),x=>x.id),['scheduled','plugins','images']);
assert.equal(order([scheduled],plugins,'space','scheduled','images',images)[2],images);
assert.deepEqual(Array.from(order([scheduled,images],plugins,'space','scheduled','images',images),x=>x.id),['scheduled','plugins','images']);
console.log('Native rail ordering, feature gates, identity and callbacks passed.');
