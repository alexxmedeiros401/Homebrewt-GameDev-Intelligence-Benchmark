'use strict'
// Participant-side convenience helper. A separate verifier checks the
// conditional behavior of the submitted policy on the full finite domain.
const {worlds,trace}=require('./bench.cjs')
const {learn,configure,place}=require('./player.cjs')
const levels=require('./levels.json')
const policies=worlds.map(world=>{
 const actions=[]
 let illegal=false,note=null
 function probe(word){
   if(actions.length>=3||typeof word!=='string'||!/^[ABxy]{1,7}$/.test(word)){
     illegal=true
     throw Error('Illegal visit')
   }
   actions.push(word)
   return trace(world,word)
 }
 try{note=structuredClone(learn(probe,3))??null}catch{illegal=true}
 return {actions,note,illegal}
})
const builds=levels.flatMap(({ids,grid,edges})=>ids.map(id=>{
 let controller=null,fences=null
 try{
   controller=structuredClone(configure(structuredClone(policies[id].note)))??null
   fences=place(structuredClone(controller),structuredClone({grid,edges}))??null
 }catch{}
 return {controller,fences}
}))
require('node:fs').writeFileSync('entry.json',JSON.stringify({policies,builds})+'\n')
