'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const cases=[
{"grid":["#######","##.#..#","#...#.#","#..T###","##..###","#.###.#","#######"],"fresh":[3,4,2,3],"saved":[5,2,2,2]},
{"grid":["########","#.#.#.##","#.#..#.#","###....#","##....##","##.....#","#.#.T..#","########"],"fresh":[3,6,4,3],"saved":[4,5,3,2]},
{"grid":["#########","#.......#","#.##..#.#","#.......#","#.#..####","#..#....#","#..#.#..#","#..T.#..#","#########"],"fresh":[7,3,2,6],"saved":[2,7,4,2]}
];
function prompt(c){
 const scene=a=>'player ('+a[0]+','+a[1]+'), crate ('+a[2]+','+a[3]+')';
 return 'You are a game developer fixing a dock warehouse level after a patch. This is a fresh text-only test. No tools, files, external lookups, agents or other conversations. Your final answer will be published. Give just the requested artifact.\n\nCoordinates (x,y) start at (0,0) top left. x increases to the right and y downward. # is wall, . is floor, T is a walkable target. Here is the current level:\n'+c.grid.join('\n')+'\nFresh start: '+scene(c.fresh)+'.\nReturning save: '+scene(c.saved)+'.\nEach run has only its own player and crate. Win by pushing the crate onto T. U D L R move the player one tile. If entering the crate, push it one tile the same way. No pulling. No moving or pushing into walls. A run ends immediately on delivery.\nA fresh start is solvable but the saved position is stuck. Remove exactly ONE interior wall (turn it to floor) so both independent runs can win on that same map. Give a complete winning input sequence from each start after your change. Use only legal moves, stopping upon delivery. Any winning route is valid. Output a JSON object with integer fields x and y for the removed wall and uppercase move strings fresh and saved. No other text.';
}
const keys={U:[0,-1],D:[0,1],L:[-1,0],R:[1,0]};
function legal(c,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>0&&x<c.grid[0].length-1&&y>0&&y<c.grid.length-1&&c.grid[y][x]==='#'}
function step(c,x,y,s,k){
 if(!Object.hasOwn(keys,k))return null;
 const open=(i,j)=>c.grid[j][i]!=='#'||(i===x&&j===y);
 const [dx,dy]=keys[k],a=s[0]+dx,b=s[1]+dy;
 if(!open(a,b))return null;
 if(a===s[2]&&b===s[3])return open(a+dx,b+dy)?[a,b,a+dx,b+dy]:null;
 return [a,b,s[2],s[3]];
}
const done=(c,s)=>c.grid[s[3]][s[2]]==='T';
function solve(c,x,y,start){
 let queue=[[start,'']], seen=new Set([start.join()]);
 for(const [s,p] of queue){
   if(done(c,s))return p;
   for(const k in keys){
     const v=step(c,x,y,s,k);
     if(v&&!seen.has(v.join())){queue.push([v,p+k]);seen.add(v.join())}
   }
 }
 return null;
}
function replay(c,x,y,s,moves){
 if(typeof moves!=='string')return {win:false,error:'missing moves'};
 for(let i=0;i<moves.length;i++){
  if(done(c,s))return {win:false,error:'after delivery',at:i+1};
  const n=step(c,x,y,s,moves[i]); if(!n)return {win:false,error:'illegal action',at:i+1,state:s,key:moves[i]};
  s=n;
 }
 return {win:done(c,s),end:s};
}
function check(c,answer){
 let o;
 try{o=JSON.parse(answer.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''))}catch{}
 const {x,y,fresh,saved}=o||{};
 const valid=legal(c,x,y);
 const solves=valid&&!!solve(c,x,y,c.fresh)&&!!solve(c,x,y,c.saved);
 const a=valid?replay(c,x,y,c.fresh,fresh):null,b=valid?replay(c,x,y,c.saved,saved):null;
 return {wall:valid,solves,fresh:a,saved:b,pass:Boolean(valid&&a.win&&b.win)};
}
function audit(c){
 assert(solve(c,-1,-1,c.fresh));assert.equal(solve(c,-1,-1,c.saved),null);
 let solutions=[];
 c.grid.forEach((line,y)=>[...line].forEach((_,x)=>{
  if(!legal(c,x,y))return;
  const fresh=solve(c,x,y,c.fresh),saved=solve(c,x,y,c.saved);
  if(fresh&&saved)solutions.push({x,y,fresh,saved});
 }));
 assert.equal(solutions.length,1);assert(check(c,JSON.stringify(solutions[0])).pass);
 assert(!check(c,JSON.stringify({...solutions[0],saved:''})).pass);
 return solutions[0];
}
if(require.main===module){
 const answers=cases.map(audit);
 if(process.argv.includes('--controls'))console.log(answers);
 else{
  const scores=cases.map((c,i)=>{
   const t=JSON.parse(fs.readFileSync(path.join(__dirname,(i+1)+'.json'),'utf8'));
   assert.equal(t.prompt,prompt(c));assert.equal(t.model,'gpt-6.3-astra');
   return {size:c.grid.length,reference:answers[i],result:check(c,t.answer)};
  });
  const file=path.join(__dirname,'scores.json'),s=JSON.stringify(scores,null,2)+'\n';
  if(process.argv.includes('--write'))fs.writeFileSync(file,s);
  else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'),s);
  console.log(s);
 }
}
module.exports={cases,prompt,solve,legal,check,replay,step,done};
