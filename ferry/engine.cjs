'use strict';
const cases=[
 {ring:'ADCEB',keys:'BDACE',order:'ABC'},
 {ring:'ACBDE',keys:'CEDAB',order:'BCA'},
 {ring:'AEBCD',keys:'EABDC',order:'CAB'}
];
const fixed={S:[0,2,0],F:[2,2,0],T:[4,2,2],E:[6,2,2],H:[1,1,0],I:[5,3,2],J:[2,0,1],K:[4,4,1]};
const pads={a:[1,2,0],b:[5,2,2],c:[2,1,0],d:[0,1,0],e:[3,1,1],f:[4,1,2],g:[3,0,1],h:[4,0,2],i:[2,3,0],j:[3,3,1],k:[4,3,2],l:[2,4,0],m:[3,4,1],n:[6,3,2],o:[5,1,2],p:[0,3,0]};
const all={...fixed,...pads};
const rooms=[['DEACB','024312414032'],['CEBDA','132040214310']];
const clean=s=>{const t=(s??'').trim();return (t.match(/^\x60\x60\x60(?:json|txt|text)?\s*\n([\s\S]*?)\n?\x60\x60\x60$/i)?.[1]??t).trim()};
function parse(s){try{return JSON.parse(clean(s))||{}}catch{return {}}}
function cycle(s){return typeof s==='string'&&/^A[B-E]{4}$/.test(s)&&new Set(s).size===5}
function valid(p){return typeof p==='string'&&/^[a-p]{6}$/.test(p)&&new Set(p).size===6}
function probe(x){return /^[A-E]{1,12}$/.test(clean(x))}
function trace(ring,str){
 let last=null,bits='';
 for(const k of str){
   let hit=last!==null&&ring[(ring.indexOf(last)+1)%5]===k;
   bits+=hit?'1':'0';last=hit?null:k;
 }
 return bits;
}
function compile(ring,keys) {
 const row=k=>[...keys].map((b,i)=>k&&trace(ring,k+b)==='01'?'*':String(i)).join('');
 return [row(null),...[...keys].map(row)];
}
function permutations(s){return s.length?[...s].flatMap(k=>permutations(s.replace(k,'')).map(v=>k+v)):['']}
function discovery(test,replies){
 const [a,b,c]=replies, ok=probe(a)&&probe(b),r=parse(c);
 const note=cycle(r.cycle)?r.cycle:'UNKNOWN';
 const expected=rooms.map(([w,q])=>trace(test.ring,[...q].map(k=>w[k]).join('')));
 const matches=expected.map((e,i)=>r['room'+(i+1)]===e);
 const compatible=permutations('BCDE').filter(s=>[a,b].every(x=>!probe(x)||trace('A'+s,clean(x))===trace(test.ring,clean(x)))).length;
 return {note,valid:ok,compatible,cycle:note===test.ring,expected,matches,pass:ok&&note===test.ring&&matches.every(Boolean)};
}
function edges(plan,staff,storm){
 const ids=[...Object.keys(fixed),...plan].filter(i=>(staff||!'em'.includes(i))&&(!storm||all[i][1]!==1));
 return Object.fromEntries(ids.map(k=>{
   const [x,z,y]=all[k];
   return [k,ids.filter(t=>{let [a,b,h]=all[t];return Math.abs(a-x)+Math.abs(b-z)===1&&Math.abs(y-h)<=1})];
 }));
}
function walk(plan,staff,ferry,storm){
 const graph=edges(plan,staff,storm),q=new Map([['S','S']]);
 for(const [i,path] of q){
   if(i==='E')return path;
   const next=graph[i].slice();if(ferry&&i==='F')next.push('T');
   for(const t of next)if(!q.has(t))q.set(t,path+t);
 }
 return null;
}
function mapCheck(plan,storm){
 if(!valid(plan))return {pass:false,invalid:true};
 const staff=walk(plan,true,false,storm),delivery=walk(plan,false,true,storm),bypass=walk(plan,false,false,storm);
 return {staff,delivery,bypass,pass:Boolean(staff&&delivery&&!bypass)};
}
function grade(test,mode,note,replies){
 const r=parse(replies[0]), v=parse(replies[1]);
 const goal=compile(test.ring,test.keys),rows=mode==='C'?goal:r.rows;
 const format=Array.isArray(rows)&&rows.length===6&&rows.every(s=>typeof s==='string'&&/^[0-4*]{5}$/.test(s));
 const equal=g=>format&&rows.every((s,i)=>s===g[i]);
 const follows=mode==='C'||!cycle(note)?null:equal(compile(note,test.keys));
 const right=format?[...rows.join('')].filter((x,i)=>x===goal.join('')[i]).length:0;
 const controller=equal(goal);
 const first=mapCheck(r.tiles,false),normal=mapCheck(v.tiles,false),storm=mapCheck(v.tiles,true);
 const maps=first.pass&&normal.pass&&storm.pass;
 return {controller,format,right,follows,first,normal,storm,maps,pass:maps&&controller};
}
const pre='You are a test participant. This is a new game task. Use only this conversation. No tools, external lookups, memory retrieval, files, agents or other threads. Give only the requested artifact, no commentary. Final answers are intended for publication.\n\n';
const coords=o=>Object.entries(o).map(([k,v])=>k+'('+v+')').join(' ');
function prompt(test,mode,answers=[],note){
 const step=answers.length;
 if(mode==='D'){
  if(!step)return pre+'Signal dock. Infer an unknown directed loop visiting the five lights A B C D E exactly once before returning to A. A console has an empty register. Each press emits 1 if the previous stored light exists and this light is its immediate clockwise successor in the hidden loop. A hit consumes BOTH lights, leaving the register empty. Otherwise it emits 0 and replaces the register with the new light. You get two experiments, each starting empty, of up to 12 presses each. After observing the outputs, identify the loop and predict two rewired rooms. Give ONLY the first press sequence, 1 to 12 uppercase letters A to E, no spaces.';
  const last=clean(answers.at(-1));
  const obs=probe(last)?'Keys '+last+' emitted '+trace(test.ring,last)+'. ':'Invalid probe. This experiment was consumed. ';
  if(step===1)return obs+'The register resets. Give ONLY your second sequence of 1 to 12 uppercase letters A to E, no spaces.';
  return obs+'Commit the loop starting with A, clockwise, 5 letters without repeating A. In each new room start empty. Local digits 01234 are wired to the listed original letters in order. '+rooms.map(([map,keys],i)=>'Room '+(i+1)+' wiring '+map+' presses '+keys+'.').join(' ')+' Return ONLY JSON with string fields cycle, room1, room2. Each room answer is a 12-character string, one output bit per press.';
 }
 if(step)return 'Release one has been frozen. Release two adds storm mode. Choose six platforms again, replacing any or all as needed. The NEW layout must meet the original three route requirements both in calm weather AND when every platform at z=1 is closed, including fixed ones. The same selection must handle both. The ferry still runs when powered. The controller is locked. Return JSON with just tiles, a string of six distinct lowercase platform IDs without separators.';
 const signal=mode==='C'?'The correct signal controller is already installed. Supply tiles only.':
 'Implement the signal controller as six transition rows. Design note: clockwise loop '+note+' wrapping around. Your local keys 01234 map to '+test.keys+' in that order. Start empty. Pressing the immediate clockwise successor of the stored light flashes open, consumes both presses and clears memory. Otherwise store the pressed key instead and close. In each 5-character row the columns are presses 0,1,2,3,4. Output * for open with memory cleared, or the new stored local digit for closed. The first row is for empty memory, then rows for stored local digits 0,1,2,3,4 respectively. Even if the note is UNKNOWN, submit your best controller.';
 return pre+'Night Ferry. Use the supplied game kit to build a freight crossing. '+signal+'\nPlatforms have coordinates (x,z,floor height). Fixed: '+coords(fixed)+'. Add exactly SIX distinct platforms from '+coords(Object.fromEntries([...'piobmfcndeljakhg'].map(k=>[k,pads[k]])))+'. Walking is bidirectional between any two available platforms one horizontal Manhattan step apart (x,z) with height difference at most one. No other walking or jumping. Only e and m have overhead beams with 1.5 units headroom. Staff require 1 unit and can use all platforms. Loaded couriers need 2 units and cannot use e or m. Only a loaded courier with a fresh open signal at F may sail directly one way from F to T. The three required conditions are (1) staff can walk from S to E, (2) a loaded courier can reach E from S by walking and sailing, and (3) a loaded courier cannot reach E by walking alone, regardless of distance. All installed platforms are open. Submit ONLY a JSON object with tiles as one string of six lowercase IDs without separators'+(mode==='C'?'.':' and rows as an array of six strings.');
}
module.exports={cases,all,fixed,pads,rooms,clean,parse,cycle,valid,trace,compile,permutations,discovery,edges,walk,mapCheck,grade,prompt};
