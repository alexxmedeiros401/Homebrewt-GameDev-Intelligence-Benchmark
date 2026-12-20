'use strict'
const fs=require('node:fs'),path=require('node:path')
const {crosscheck}=require('./crosscheck.cjs')
const maps=require('./maps.json')
function grade(input){
  if(!Array.isArray(input)||input.length!==maps.length)return {reward:0,passed:0,total:maps.length,error:'Expected one answer per map, in order.'}
  let passed=0,first=null
  for(const [i,map] of maps.entries()){
    const {grid,edges,candidates}=map
    const {results}=crosscheck(grid,edges)
    const reject=candidates.filter(p=>!results[p].fresh||results[p].lost.length>0)
    const a=input[i]
    const choice=candidates.includes(a?.ship)&&!reject.includes(a?.ship)
    const exact=Array.isArray(a?.unsafe)&&a.unsafe.every(x=>reject.includes(x))&&reject.every(x=>a.unsafe.includes(x))
    if(choice&&exact)passed++
    else if(!first)first={index:i,choice,exact}
  }
  return {reward:+(passed===maps.length),passed,total:maps.length,first}
}
if(require.main===module){
  let result={reward:0,passed:0,total:maps.length,error:'No valid submission.'},input
  try{
    const f='/app/review.json',s=fs.lstatSync(f)
    if(s.isFile()&&s.size<=1024*1024)input=JSON.parse(fs.readFileSync(f,'utf8'))
  }catch{}
  if(input!==undefined)result=grade(input)
  const d='/logs/verifier'
  fs.writeFileSync(path.join(d,'report.json'),JSON.stringify(result,null,2)+'\n')
  fs.writeFileSync(path.join(d,'reward.txt'),result.reward+'\n')
  console.log(JSON.stringify(result))
}
module.exports={grade}
