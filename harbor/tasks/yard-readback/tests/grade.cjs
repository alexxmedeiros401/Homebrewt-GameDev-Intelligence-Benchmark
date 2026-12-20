'use strict'
// The separate verifier reads plain data. No participant script is loaded.
const fs=require('node:fs'),Y=require('./engine.js'),cases=require('./positions.json')
const {isDeepStrictEqual:same}=require('node:util')
function one(id,item){
 const {rows,s}=cases[id],g=Y.game(rows),path=g.scan([s]).from(s)
 const map=rows.map(r=>[...r].map(c=>{
   if(c==='a')return (s.lights&1)?'x':'o'
   if(c==='b')return (s.lights&2)?'x':'o'
   if(c==='C'||c==='S'||(c==='q'&&s.badge))return '.'
   return c
 }).join(''))
 const read=same(item?.map,map)&&item?.p===s.p&&item?.c===s.c
 const win=path!==null,decision=item?.win===win
 const format=!!item&&typeof item==='object'&&!Array.isArray(item)&&
   Object.keys(item).sort().join('|')==='c|map|p|route|win'&&typeof item.win==='boolean'&&
   (item.win?typeof item.route==='string'&&/^[URDL]{1,300}$/.test(item.route):item.route===null)
 let advice=decision&&format
 if(win&&advice){
   let state=s
   for(const d of item.route)state=g.step(state,d)
   advice=g.won(state)
 }
 return {id,read,decision,format,advice,pass:read&&advice,minimumMoves:path?.length??null}
}
function grade(data){
 const items=Object.keys(cases).map(k=>one(k,data?.[k]))
 const passed=items.filter(x=>x.pass).length
 return {passed,total:items.length,reward:passed/items.length,items}
}
if(require.main===module){
 const input='/app/answer.json'
 let candidate=null
 try{
   const st=fs.lstatSync(input)
   if(st.isFile()&&st.size<=65536)candidate=JSON.parse(fs.readFileSync(input,'utf8'))
 }catch{}
 const r=grade(candidate)
 fs.writeFileSync('/logs/verifier/report.json',JSON.stringify(r,null,2)+'\n')
 fs.writeFileSync('/logs/verifier/reward.txt',r.reward+'\n')
 console.log(JSON.stringify(r))
}
module.exports={grade}
