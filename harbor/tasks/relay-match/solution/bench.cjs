'use strict'
function permutations(items) {
  return items.length?items.flatMap((v,i)=>permutations(items.filter(q=>q!==v)).map(l=>[v,...l])):[[]]
}
const unique=permutations([0,1,2,3])
const worlds=unique.flatMap(a=>unique.map(b=>({A:a,B:b})))
function trace(world,word){
  let charge=3,out=''
  for(const action of word){
    if(action==='A'||action==='B')charge=world[action][charge]
    else if(action==='x'||action==='y'){
      const bit=action==='x'?1:2
      out+=(charge&bit)?'1':'0'
      charge&=~bit
    }else throw Error('Not a pad or beacon')
  }
  return out
}
// The engine stores spent brakes, with the opposite channel order.
function rewire(q){return ((3-q)&1)*2+((3-q)>>1)}
function build(world){
  const rows=fn=>[0,1,2,3].map(q=>rewire(fn(rewire(q))))
  return {red:rows(q=>world.B[q]),blue:rows(q=>world.A[q]),gold:rows(q=>world.B[world.A[q]])}
}
function canon(a){return a.A.join('')+'/'+a.B.join('')}
function words(n){
  let seq=['']
  for(let i=0;i<n;i++)seq=seq.flatMap(s=>[...((i===n-1)?'xy':'ABxy')].map(a=>s+a))
  return seq
}
const fixed=['AxyAxy','xAxy','BxyBxy','xBxy']
module.exports={worlds,unique,trace,build,rewire,canon,words,fixed}
