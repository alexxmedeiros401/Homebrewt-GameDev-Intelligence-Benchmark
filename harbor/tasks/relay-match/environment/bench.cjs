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
module.exports={worlds,trace}
