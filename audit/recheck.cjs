/* Post-run audit only. Reads published artifacts and writes a report to stdout.
   No model calls, generated code execution or changes to the original protocol. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replaceAll('\r\n', '\n');
const json = name => JSON.parse(read(name));
const sha = name => createHash('sha256').update(read(name)).digest('hex');
assert.equal(sha('challenge/engine.cjs'), '955c01d61f4469eedd0d408f26b652d74d3796c16ca4496d76533d0ca6f0fd19');
assert.equal(sha('challenge/tasks.json'), 'd1e32cdd84ccd10a8f2b2a317c834b74869f369292982916460e25cd7c3951f9');
const {gradeQuarry} = require(path.join(root, 'challenge/engine.cjs'));

// Parse the published problem, rather than copying the grade engine's coordinates.
const coordinates = [...json('challenge/tasks.json').quarry.matchAll(/\b([A-Za-z])\((\d+),(\d+),(\d+)\)/g)];
const point = Object.fromEntries(coordinates.map(([,key,x,z,h]) => [key,[+x,+z,+h]]));
const fixed = Object.keys(point).filter(k => k === k.toUpperCase());
const options = Object.keys(point).filter(k => k === k.toLowerCase());
assert.equal(fixed.length, 9);
assert.equal(options.join(''), 'abcdefghijklmno');
function adjacent(a,b) {
  const [x,z,h] = point[a], [X,Z,H] = point[b];
  return Math.abs(x-X) + Math.abs(z-Z) === 1 && Math.abs(h-H) <= 1;
}
function validRoutes(tiles) {
  const ids = fixed.concat([...tiles]);
  if (new Set(ids.map(k => point[k].slice(0,2).join(','))).size !== ids.length) return [];
  for (const k of tiles) {
    const [x,z,h] = point[k];
    if (x === 5 && z === 2 && h + 2 > 4.5) return [];
    // On this integer grid, off-diagonal columns cannot meet x=z (2*0.4 < 1).
    // Only one optional cell is centered on the sight segment, at (1,1).
    // The ray enters that cell at x=z=0.6 with height 1.3.
    if (x === z && x === 1 && h + 0.75 >= 1.3) return [];
  }
  const neighbors = Object.fromEntries(ids.map(k => [k,ids.filter(j => adjacent(k,j))]));
  // No path-length bound in the gate-removal check.
  const reachable = new Set(['S']);
  for (const k of reachable) for (const j of neighbors[k]) if (j !== 'G') reachable.add(j);
  if (reachable.has('E') || !reachable.has('P')) return [];
  // Enumerate actual action histories, including revisits to the starting platform.
  const routes = [];
  function walk(s) {
    if (s.endsWith('E')) { routes.push(s); return; }
    if (s.length >= 13) return;
    for (const j of neighbors[s.at(-1)]) if (j !== 'G' || s.includes('P')) walk(s+j);
  }
  walk('S');
  return routes;
}
function* choose(prefix='', start=0) {
  if (prefix.length === 4) { yield prefix; return; }
  for (let i=start; i<options.length; i++) yield* choose(prefix+options[i], i+1);
}
const plans = new Map([...choose()].map(t => [t,validRoutes(t)]));
const solutions = [...plans].filter(([,r]) => r.length > 0);
assert.equal(plans.size, 1365);
assert.deepEqual(solutions.map(([tiles,r]) => [tiles,r.length]), [['aejl',1],['ajkl',11]]);
const old = (tiles,route) => gradeQuarry([JSON.stringify({tiles,path:route})]).pass;
function corrected(tiles,route) {
  return typeof tiles === 'string' && !!plans.get([...tiles].sort().join(''))?.includes(route);
}
const differences = [];
for (const [tiles,routes] of solutions) for (const route of routes) {
  assert(corrected(tiles,route));
  if (!old(tiles,route)) differences.push({tiles,path:route});
}
assert.deepEqual(differences,[{tiles:'ajkl',path:'SRSRakPTGlUjE'}]);
assert(corrected('aklj','SRSRakPTGlUjE'));     // revisit S on move 2
assert(!corrected('aklj','SRSRSRakPTGlUjE')); // 14 moves
assert(!corrected('aejl','SRaVeTGlUjE'));      // G without P
assert(!corrected('aklj','SRE'));             // illegal jump
assert(!corrected('akgj','SRakPTGgUjE'));     // beam collision
assert(!corrected('aijl','SRaVWiE'));         // bypass
assert(!corrected('bdjl','SRbdPTGlUjE'));     // blocked view

const replays = {};
for (const row of json('challenge/scores.json')) {
  const reply = json('challenge/records/'+row.id+'.json').records.quarry[0].answer;
  const input = JSON.parse(reply.trim().replace(/^\x60{3}(?:javascript|json|js)?\s*\n([\s\S]*?)\n?\x60{3}$/i,'$1'));
  const revised = Object.keys(input).sort().join() === 'path,tiles' && corrected(input.tiles,input.path);
  assert.deepEqual(gradeQuarry([reply]), row.quarry);
  assert.equal(revised, row.quarry.pass);
  replays[row.id] = revised ? 'pass' : row.quarry.error ? 'invalid submission' : 'fail';
}
assert.equal(Object.keys(replays).length,4);

// Read the actual constrained output menus, including every inferred-note run.
const tables = {A:'0011',B:'0101','NOT A':'1100','NOT B':'1010','A OR B':'0111','A AND B':'0001',
  'A != B':'0110','A == B':'1001',FALSE:'0000',TRUE:'1111'};
const levels = new Set(), notes = {};
let submissions=0, missing=0, alwaysOff=0;
for (const file of ['runs.json','phi.json','qwen.json']) for (const run of json(file).runs) {
  const menu = run.calls[4].request.format.properties.table.enum;
  assert.deepEqual(menu,Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0')));
  const key = 5 + Object.keys(run.builds).indexOf('inferred');
  const allowed = run.calls[key].request.format.properties.power.enum;
  assert.deepEqual(allowed,Object.keys(tables));
  const note = run.note;
  notes[note] = (notes[note] || 0)+1;
  if (!allowed.some(op => tables[op] === note)) missing++;
  if (note === '0000') alwaysOff++;
  for (const b of Object.values(run.builds)) {
    levels.add([b.power || 'A != B',b.shaft,b.ramp].join('/'));
    submissions++;
  }
}
assert.deepEqual([submissions,levels.size,missing,alwaysOff],[27,8,3,5]);
assert.deepEqual(notes,{'0000':5,'0010':3,'0001':1});
console.log(JSON.stringify({
  quarry:{platformSets:plans.size,validSets:solutions.length,validRoutes:solutions.flatMap(([,r])=>r).length,
    validRoutesMissedByOriginal:differences,replays,changedRecordedScores:0},
  clinic:{submissions,uniqueConfigurations:levels.size,notes,missingFromMenu:missing,alwaysOff}
},null,2));
