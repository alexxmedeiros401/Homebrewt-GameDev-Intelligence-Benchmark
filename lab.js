/* Same finite transition system for the public viewer and the offline replay.
   The candidate provides data, never evaluator code. No network, DOM or model needed. */
'use strict';
const Lab = (() => {
  const gates = {
    'A': (a,b)=>a, 'B': (a,b)=>b,
    'NOT A': (a,b)=>!a, 'NOT B': (a,b)=>!b,
    'A OR B': (a,b)=>a||b, 'A AND B': (a,b)=>a&&b,
    'A != B': (a,b)=>a!==b, 'A == B': (a,b)=>a===b,
    'FALSE': ()=>false, 'TRUE': ()=>true
  };
  const spec = '0110'; // desired outputs from the bridge, in binary input order
  const dims = {shaft:['205','220','240','300'],ramp:['0','80','120','240']};
  const modes = ['inferred','given','fixed'];
  function read(row, mode) {
    const keys = (mode==='fixed' ? ['ramp','shaft'] : ['power','ramp','shaft']);
    if (!modes.includes(mode) || !row || Object.keys(row).sort().join()!==keys.join() ||
        !dims.shaft.includes(row.shaft) || !dims.ramp.includes(row.ramp) ||
        (mode!=='fixed' && !Object.hasOwn(gates,row.power))) throw Error('Bad level submission');
    return {power:mode==='fixed'?'A != B':row.power,shaft:+row.shaft,ramp:+row.ramp};
  }
  const controls = {
    clean:{power:'A != B',shaft:220,ramp:120},
    alternate:{power:'A != B',shaft:240,ramp:120},
    bypass:{power:'A != B',shaft:220,ramp:240},
    wrong:{power:'A OR B',shaft:220,ramp:120},
    narrow:{power:'A != B',shaft:205,ramp:120},
    wide:{power:'A != B',shaft:300,ramp:120},
    staff:{power:'A != B',shaft:220,ramp:80},
    dead:{power:'FALSE',shaft:220,ramp:120},
    partial:{power:'NOT A',shaft:220,ramp:120}
  };
  const names={load:'Load medicine',toggle:'Switch A',board:'Board lift',back:'Step off',ride:'Ride up',exit:'Deliver',ramp:'Take ramp'};
  function table(level) {
    return [0,1,2,3].map(i=>+gates[level.power](i>>1,i&1)).join('');
  }
  // S starts with A lit. Loading sets B permanently. The suffix is A.
  // D dock, L lower cabin, U upper cabin, C clinic (terminal).
  function moves(level,state,cut) {
    if(state==='S') return {load:'D1'};
    const [place,bit]=state;
    if(place==='D') {
      const m={toggle:'D'+(1-bit),board:'L'+bit};
      if(level.ramp>=200) m.ramp='C'+bit;
      return m;
    }
    if(place==='L') {
      const m={back:'D'+bit};
      if(!cut && level.shaft>=220 && gates[level.power](+bit,1)) m.ride='U'+bit;
      return m;
    }
    if(place==='U') return {exit:'C'+bit};
    return {};
  }
  function search(level,cut) {
    const paths = new Map([['S',[]]]);
    let win = null;
    for(const [s,p] of paths) {
      if(s[0]==='C' && win===null) win=p;
      for(const [action,next] of Object.entries(moves(level,s,cut))) {
        if(!paths.has(next)) paths.set(next,p.concat(action));
      }
    }
    return {states:[...paths.keys()], win};
  }
  function grade(level) {
    const on=search(level,false),off=search(level,true);
    const checks={
      rule:table(level)===spec,
      shaft:level.shaft>=200+2*10 && level.shaft<=250,
      staff:level.ramp>=90,
      deliver:on.win!==null,
      required:off.win===null
    };
    return {table:table(level),checks,on,off,pass:Object.values(checks).every(Boolean)};
  }
  function result(run,mode) {
    const level=read(run.builds[mode],mode), g=grade(level);
    return {seed:run.seed,mode,note:mode==='inferred'?run.note:null,
            level,...g,success:g.pass&&(mode!=='inferred'||run.note===spec)};
  }
  return {modes,names,spec,dims,controls,moves,search,table,grade,result,read,gates};
})();
if(typeof module!=='undefined') module.exports=Lab;
