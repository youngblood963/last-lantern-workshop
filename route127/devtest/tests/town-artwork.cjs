const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const route = path.resolve(__dirname, '../..');
const source = name => fs.readFileSync(path.join(route, name), 'utf8');
for (const environment of ['devtest', 'playtest']) {
 const entry = source(environment + '/index.html');
 assert.ok(entry.lastIndexOf('town_artwork.js') > entry.lastIndexOf('location_artwork_role.js'));
 assert.ok(entry.lastIndexOf('town_artwork.css') > entry.lastIndexOf('motel_interiors.css'));
}
assert.match(source('runtime/town_artwork.css'), /object-fit:contain!important/);
assert.match(source('runtime/town_artwork.css'), /background-image:var\(--r127-town-backing,none\)!important/);

const listeners = new Map();
const classes = new Set(), properties = new Map();
const figure = {
 classList: {toggle(name, value) { if (value) classes.add(name); else classes.delete(name); }},
 style: {setProperty: properties.set.bind(properties), removeProperty: properties.delete.bind(properties)}
};
let width = 1672, height = 941, resized;
let model = {active: true, artworkCategory: 'location', art: 'solace_johnny_shop.png'};
const img = {
 src: 'https://example.test/solace_johnny_shop.png', naturalWidth: 1672, naturalHeight: 941,
 getAttribute() { return this.src; },
 getBoundingClientRect() { return {width, height}; },
 addEventListener(name, run) { listeners.set(name, run); }
};
const ui = {element: {figure,img}, model: () => model, sync() {}, displaysArtwork: () => true};
const context = vm.createContext({
 GraphicalUI: ui, combatState: null,
 ResizeObserver: class {constructor(run) {resized = run;} observe() {}}
});
vm.runInContext(source('runtime/town_artwork.js'), context);
ui.sync();
assert.ok(classes.has('r127-town-art'));
assert.equal(properties.size, 0, 'Johnny naturally fits and needs no backing');
width = 658; height = 243; resized();
assert.match(properties.get('--r127-town-backing'), /linear-gradient.*solace_johnny_shop\.png/);
width = 358; height = 550; resized();
assert.ok(properties.has('--r127-town-backing'), 'Tall mobile frame gets edge fill');
img.naturalWidth = 0; listeners.get('load')();
assert.equal(properties.size, 0, 'Pending artwork does not request a backing');
img.naturalWidth = 1672;
for (const category of ['scenario','regional','casino']) {
 model = {...model, artworkCategory: category};
 ui.sync();
 assert.equal(classes.size, 0);
 assert.equal(properties.size, 0);
}
model = {...model, artworkCategory: 'location'};
context.combatState = {source: 'factoryFight'};
ui.sync();
assert.equal(classes.size, 0, 'Combat keeps its existing renderer');
context.combatState = null;
img.src = 'https://example.test/new_dominion_checkpoint.png';
ui.sync();
assert.equal(classes.size, 0, 'Layered checkpoint keeps its own sky');
console.log('PASS settlement ownership, natural fit, responsive backing, and protected scene exclusions');
