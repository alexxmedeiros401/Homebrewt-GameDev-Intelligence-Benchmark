'use strict';

// Independent oracle. Tabulate moves from every open square with every
// inventory, including positions where the new rules would never let a fresh
// player stop. A migrated save can still start on such a square.
function crosscheck(gr, edges, program) {
  if (!Array.isArray(gr) || !gr.length || typeof gr[0] !== 'string' ||
      !gr.every(row => typeof row === 'string' && row.length === gr[0].length)) {
    throw new TypeError('Expected a rectangular array of board strings');
  }

  const width = gr[0].length;
  const stride = width + 2;
  const size = stride * (gr.length + 2);
  const open = new Uint8Array(size); // The unfilled border acts like rock.
  const beacon = new Uint8Array(size);
  const brake = new Uint8Array(size);
  const cells = [];
  const markers = 'SABCxy';
  const at = Object.create(null);
  for (let r = 0; r < gr.length; r++) {
    for (let c = 0; c < gr[r].length; c++) {
      const ch = gr[r][c];
      if (ch === '#') continue;
      const p = (r + 1) * stride + c + 1;
      if (ch !== '.') {
        if (!markers.includes(ch) || at[ch] !== undefined) {
          throw new Error('Unknown or duplicate marker ' + ch);
        }
        at[ch] = p;
      }
      cells.push(p);
      open[p] = 1;
    }
  }
  for (const ch of markers) {
    if (at[ch] === undefined) throw new Error('Missing marker ' + ch);
  }
  beacon[at.A] = 1;
  beacon[at.B] = 2;
  beacon[at.C] = 4;
  brake[at.x] = 1;
  brake[at.y] = 2;

  // Both releases use the same state numbering. The old graph only populates
  // lit masks 0..3, so an old state number already represents its migration.
  const initial = at.S * 32;
  const directions = [-stride, 1, stride, -1];
  // Convert the unpadded row-major endpoints into two directed barriers.
  const padded = i => (Math.floor(i / width) + 1) * stride + i % width + 1;
  if (!Array.isArray(edges) || edges.length !== 10) {
    throw new TypeError('Expected ten candidate fence edges');
  }
  const barriers = edges.map(edge => {
    if (!Array.isArray(edge) || edge.length !== 2 ||
        !edge.every(i => Number.isInteger(i) && i >= 0 && i < width * gr.length)) {
      throw new TypeError('Invalid fence endpoints');
    }
    const [a, b] = edge.map(padded);
    const dir = directions.indexOf(b - a);
    if (!open[a] || !open[b] || dir === -1) {
      throw new Error('Each fence must join two adjacent open squares');
    }
    return [4 * a + dir, 4 * b + (dir ^ 2)];
  });
  const blocked = new Uint8Array(size * 4);
  const n = size * 32; // id = square * 32 + spent * 8 + lit
  const incoming = new Int32Array(n);
  const next = new Int32Array(n * 4);
  const oldMoves = new Int32Array(n * 4).fill(-1);
  const stack = new Int32Array(n);
  const winning = new Uint8Array(n);

  function solve(goal, pair = '') {
    blocked.fill(0);
    for (const digit of pair) {
      const [forward, backward] = barriers[digit];
      blocked[forward] = blocked[backward] = 1;
    }
    incoming.fill(-1);
    winning.fill(0);
    for (const p of cells) {
      // Full beacons at S is terminal. There are no slides out of that state.
      const limit = p === at.S ? goal : goal + 1;
      for (let spent = 0; spent < 4; spent++) {
        const source = p * 32 + spent * 8;
        for (let d = 0; d < 4; d++) {
          const step = directions[d];
          let q = p;
          let gained = 0;
          let after = spent;
          while (open[q + step] && !blocked[q * 4 + d]) {
            q += step;
            gained |= beacon[q] & goal;
            if(program && goal===7 && beacon[q]){
              after=[null,program.red,program.blue,null,program.gold][beacon[q]][after]
            }
            if (q === at.S) break;
            if (brake[q] & ~after) {
              after |= brake[q];
              break;
            }
          }
          if (q === p) continue;
          const dest = q * 32 + after * 8;
          for (let lit = 0; lit < limit; lit++) {
            const edge = 4 * (source + lit) + d;
            const target = dest + (lit | gained);
            // Each incoming edge encodes its source as floor(edge / 4).
            next[edge] = incoming[target];
            incoming[target] = edge;
            if (goal === 3) oldMoves[edge] = target;
          }
        }
      }
    }

    // One reverse closure from all four terminal states, independent of the
    // initial state and of which saves we will later ask about.
    let top = 0;
    for (let spent = 0; spent < 4; spent++) {
      const finish = initial + spent * 8 + goal;
      winning[finish] = 1;
      stack[top++] = finish;
    }
    while (top) {
      const state = stack[--top];
      for (let e = incoming[state]; e !== -1; e = next[e]) {
        const from = e >>> 2;
        if (winning[from]) continue;
        winning[from] = 1;
        stack[top++] = from;
      }
    }
    return !!winning[initial];
  }

  const old = solve(3);
  const eligible = [];
  const seen = new Uint8Array(n);
  let top = 0;
  stack[top++] = initial;
  seen[initial] = 1;
  while (top) {
    const id = stack[--top];
    const p = id >>> 5;
    const lit = id & 7;
    if (winning[id] && id !== initial && !(p === at.S && lit === 3)) {
      const row = Math.floor(p / stride) - 1;
      const col = p % stride - 1;
      const spent = (id >>> 3) & 3;
      eligible.push({ id, key: [row, col, lit, spent].join(',') });
    }
    for (let e = id * 4; e < id * 4 + 4; e++) {
      const to = oldMoves[e];
      if (to === -1 || seen[to]) continue;
      seen[to] = 1;
      stack[top++] = to;
    }
  }
  eligible.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const saves = eligible.map(s => s.key);
  const results = {};
  function record(pair) {
    const fresh = solve(7, pair);
    const lost = eligible.filter(s => !winning[s.id]).map(s => s.key);
    results[pair] = { fresh, lost };
  }
  record('');
  for (let i = 0; i < 9; i++) {
    for (let j = i + 1; j < 10; j++) record(String(i) + j);
  }
  return { old, saves, results };
}

module.exports = { crosscheck };

if (require.main === module) {
  const assert = require('node:assert/strict');
  // Fence 0 lets a fresh player stop at B and turn down to C. It also
  // strands the only old save on the far side of the same fence.
  const turn = crosscheck([
    'SAB.#',
    '##.##',
    '##C##',
    '#####',
    '.....',
    '.....',
    'xy###',
  ], [
    [2, 3], [20, 21], [21, 22], [22, 23], [23, 24],
    [25, 26], [26, 27], [27, 28], [28, 29], [30, 31],
  ]);
  assert.equal(turn.old, true);
  assert.deepEqual(turn.saves, ['0,3,3,0']);
  assert.equal(Object.keys(turn.results).length, 46);
  for (const [pair, result] of Object.entries(turn.results)) {
    const works = pair.includes('0');
    assert.deepEqual(result, { fresh: works, lost: turn.saves });
  }

  // Both brakes stop once. Returning from x to S is a valid save, and the
  // old save at C must be able to leave and reenter to light it.
  const spare = [
    [12, 13], [13, 14], [14, 15], [15, 16], [16, 17],
    [18, 19], [19, 20], [20, 21], [21, 22], [22, 23],
  ];
  const brakes = crosscheck(['SAxByC', '######', '......', '......'], spare);
  assert.deepEqual(brakes.saves, ['0,0,1,1', '0,2,1,1', '0,4,3,3', '0,5,3,3']);
  assert.deepEqual(brakes.results[''], { fresh: true, lost: [] });
  const blocked = crosscheck(['SA#B.C', '######', '......', '....xy'], spare);
  assert.equal(blocked.old, false);
  assert.deepEqual(blocked.saves, []);
  console.log('Crosscheck assertions passed.');
}
