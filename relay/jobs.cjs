'use strict'
const fs=require('node:fs'),path=require('node:path')
const {worlds}=require('./bench.cjs'),{tasks}=require('./grade.cjs'),{plan}=require('./worlds.cjs')
const read=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'batches',f+'.json'),'utf8'))
const order=worlds.map((world,id)=>({id,world}))
let state=73911
for(let i=order.length-1;i;i--){
  state=(Math.imul(state,1664525)+1013904223)>>>0
  const j=Math.floor(state*(i+1)/4294967296)
  ;[order[j],order[i]]=[order[i],order[j]]
}
function jobs(i,rows){
 const learning=[3,4].map(n=>read('learn-'+i+'-'+n))
 const installs=read('install-'+i)
 const cases=tasks(rows,learning,installs)
 return {learning,installs,cases}
}
if(require.main===module){
 const list=process.argv[2]==='sources'?order:jobs(process.argv[3],plan()).cases
 console.log(JSON.stringify(list))
}
module.exports={read,order,jobs}
