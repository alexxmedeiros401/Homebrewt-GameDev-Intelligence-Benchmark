'use strict';
// Export/play the same table. Neither source nor agent-controlled checks enter the verifier.
const fs = require('node:fs');
const [op, phase, ...keys] = process.argv.slice(2);
const actions = ['left','right','take','use','fall','wait','save','tide'];
if (!['launch','update'].includes(phase) || !['play','build'].includes(op)) {
  throw Error('Run node engine.cjs build|play launch|update [actions...]');
}
const file = phase + '.json';
const identity = (s,k) => JSON.stringify([s,k]);
const ordered = ({x,cell,gate,points,high,anchor}) => ({x,cell,gate,points,high,anchor});
if (op === 'build') {
  const step = require('./step.cjs'), table = {};
  const add = state => {
    for (const k of actions) {
      const key = identity(state,k);
      table[key] = step({...state},k);
    }
  };
  for (let x=0;x<=4;x++) for (const [cell,gate,points] of [[false,false,0],[true,false,0],[false,true,25]]) {
    const state = {x,cell,gate,points};
    add(state);
    if (phase === 'update') {
      for (const high of [false,true]) for (let anchor=0;anchor<=3;anchor++) add({...state,high,anchor});
    }
  }
  fs.writeFileSync(file, JSON.stringify(table)+'\n');
  console.log('Exported',Object.keys(table).length,'rows to',file);
} else {
  const table=JSON.parse(fs.readFileSync(file,'utf8'));
  let state={x:0,cell:false,gate:false,points:0};
  for(const k of keys) {
    state=table[identity(ordered(state),k)];
    if (!state) throw Error('Missing transition for '+k);
    console.log(k, JSON.stringify(state));
  }
}
