'use strict';
// Evaluate only the immutable exported table. This program never imports submitted JS.
const fs=require('node:fs'),path=require('node:path');
const {isDeepStrictEqual}=require('node:util');
const actions=['left','right','take','use','fall','save','tide','wait'];
const base={x:0,cell:false,gate:false,points:0};
function transition(s,key,update) {
  let {x,cell,gate,points,high=false,anchor=0}=s;
  if (x!==4) {
    const dry = p => !(p===3 && high);
    switch(key) {
      case 'left':
      case 'right': {
        const next=x+(key==='left'?-1:1);
        if (next>=0 && next<=4 && (next!==3 || (gate && dry(next)))) x=next;
        break;
      }
      case 'take': if(x===1 && !gate) cell=true; break;
      case 'use': if(x===2 && cell) {gate=true; cell=false; points=25} break;
      case 'save': if(update && dry(x)) anchor=x; break;
      case 'tide': if(update) high=!high; break;
      case 'fall': x=dry(anchor)?anchor:2; break;
    }
  }
  return update?{x,cell,gate,points,high,anchor}:{x,cell,gate,points};
}
function states(update) {
  const root = update?{...base,high:false,anchor:0}:base;
  const seen=new Map([[JSON.stringify(root),[]]]);
  for (const [raw,route] of seen) for(const key of actions) {
    const next=JSON.stringify(transition(JSON.parse(raw),key,update));
    if(!seen.has(next))seen.set(next,route.concat(key));
  }
  return [...seen].map(([raw,route])=>[JSON.parse(raw),route]);
}
function grade(phase,table) {
  const update=phase==='update';
  if(!update && phase!=='launch')throw Error('Unknown release');
  const histories=states(update);
  if(update) histories.push(...states(false));
  const report={phase,checks:0,matched:0,legacyChecks:0,legacyMatched:0};
  for(const [state,route] of histories) for(const action of actions){
    const key=JSON.stringify([state,action]);
    const expected=transition(state,action,update);
    const legacy=update && state.high===undefined;
    report.checks++;
    if (legacy) report.legacyChecks++;
    if(Object.hasOwn(table,key)&&isDeepStrictEqual(table[key],expected)) {
      report.matched++;
      if(legacy)report.legacyMatched++;
    } else if(!report.firstFailure) {
      report.firstFailure={route,state,action,legacy,expected,actual:table[key]??null};
    }
  }
  if(report.checks!==(update?696:88))throw Error('Unexpected coverage');
  report.reward=Number(report.matched===report.checks);
  return report;
}
function main(phase,file,out) {
  let table;
  try {
    const st=fs.lstatSync(file);
    if(!st.isFile() || st.size>1024*1024) throw Error();
    table=JSON.parse(fs.readFileSync(file,'utf8'));
    if(!table || Array.isArray(table)||typeof table!=='object')throw Error();
  } catch {
    table={};
  }
  const report=grade(phase,table);
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(report,null,2)+'\n');
  fs.writeFileSync(path.join(out,'reward.txt'),report.reward+'\n');
  console.log(JSON.stringify(report));
}
if(require.main===module)main(...process.argv.slice(2));
module.exports={states,transition,grade};
