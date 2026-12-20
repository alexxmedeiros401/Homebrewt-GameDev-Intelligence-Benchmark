const dirs=[[0,-1,'U'],[0,1,'D'],[-1,0,'L'],[1,0,'R']];
let s=19023;function rnd(n){s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n)}
function solve(w,h,floor,p,c,t){
 const q=new Map([[p+' '+c,'']]);
 for(const [k,v] of q){
  const [a,b]=k.split(' ').map(Number);
  if(b===t)return v;
  for(const [dx,dy,m] of dirs){
   const d=dx+w*dy,g=a+d,j=g===b?b+d:b;
   if(!floor.has(g)||!floor.has(j))continue;
   const tag=g+' '+j;if(!q.has(tag))q.set(tag,v+m);
  }
 }
 return null;
}
for(let size of [7,8,9]){
 let w=size,h=size,n=0;
 for(let count=0;count<50000&&n<1;count++){
 const floor=new Set(),walls=[];
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(rnd(10)<7)floor.add(x+w*y);else walls.push(x+w*y);
 const sample=()=>[...floor][rnd(floor.size)];
 let p=sample(),c=sample(),t=sample(),p2=sample(),c2=sample();
 if(new Set([p,c,t,p2,c2]).size<5)continue;
 let test=a=>[solve(w,h,a,p,c,t),solve(w,h,a,p2,c2,t)];
 let orig=test(floor);if(!orig[0]||orig[1])continue;
 let ok=walls.map(i=>[i,...test(new Set([...floor,i]))]).filter(x=>x[2]);if(ok.length!==1)continue;
 let [i,u,v]=ok[0],low=size===7?6:size===8?12:18;
 if(v.length<low||v.length>low+5||u.length<4||u.length>16||Math.abs(i-c2)===1||Math.abs(i-c2)===w)continue;
 const grid=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>{let i=x+w*y;return i===t?'T':floor.has(i)?'.':'#'}).join(''));
 console.log(JSON.stringify({grid,fresh:[p%w,Math.floor(p/w),c%w,Math.floor(c/w)],saved:[p2%w,Math.floor(p2/w),c2%w,Math.floor(c2/w)]}),[i%w,Math.floor(i/w)],u,v);
 n++;
 }
}
