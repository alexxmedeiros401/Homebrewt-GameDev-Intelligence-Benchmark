'use strict'
const {witness}=require('./strategy.cjs')
const {build}=require('./bench.cjs')
const {board,choices}=require('./polar.js')
const learn=witness()
function place(controller,level){
 const b=board(level.grid,level.edges,controller),old=b.old()
 for(const k of choices){
   const v=b.assess(k,old)
   if(v.fresh&&!v.lost.length)return k
 }
 return ''
}
module.exports={learn,configure:build,place}
