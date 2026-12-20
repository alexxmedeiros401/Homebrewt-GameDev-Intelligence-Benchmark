'use strict'
const assert=require('node:assert/strict')
const A=require('./rules.js')
function control(v=0){
 const kit={}
 for(const [k,c] of Object.entries(A.palette)){
   const cube=(x,y,z,w,h,d,t=c)=>[x,y,z,w,h,d,t]
   const pad=v?[cube(0,.03,0,.92,.06,.92)]:[cube(0,.03,.4,.94,.06,.16),cube(0,.03,-.4,.94,.06,.16),cube(.4,.03,0,.16,.06,.64),cube(-.4,.03,0,.16,.06,.64)]
   if(k==='wall')kit[k]=[cube(0,.20,0,.93,.40,.93)]
   else if(k==='worker'||k==='crate'){
     kit[k]=[cube(0,.34,0,v ? .40 : .5,.50,v ? .47 : .5),cube(0,.64,0,.34,.10,.34,k==='worker'?'#DBE5F1':'#512618')]
     if(!v)kit[k].push(cube(0,.71,0,.29,.04,.29))
   }else if(k==='gateClosed')kit[k]=[cube(0,.34,0,.87,.60,.19)]
   else if(k.startsWith('gate'))kit[k]=[-.41,.41].flatMap(x=>[-.41,.41].map(z=>cube(x,.20,z,.16,v ? .38 : .4,.16)))
   else kit[k]=pad
 }
 return kit
}
function unit(all=A.cases()){
 const good=control()
 for(const flag of [0,1])assert.ok(A.fits(A.parse(JSON.stringify(control(flag))),all).pass)
 const mutate=(key,box,why)=>{
   const k=control();k[key]=[box];assert.ok(A.design(k).some(f=>f[1]===why),why)
 }
 mutate('gateOpen',[0,.28,0,.7,.46,.3,A.palette.gateOpen],'passage')
 mutate('gateClosed',[0,.03,0,.87,.06,.19,A.palette.gateClosed],'barrier')
 mutate('worker',[0,.29,0,.2,.4,.2,A.palette.worker],'central solid')
 mutate('bay',[.2,.03,0,.84,.06,.36,A.palette.bay],'bounds')
 mutate('aOn',[0,.03,0,.9,.06,.9,A.palette.aOff],'reserved color')
 const k=control()
 k.stamp=[[0,.24,0,.35,.4,.35,A.palette.stamp]]
 const failure=A.fits(k,all)
 assert.equal(failure.faults.length,0);assert.ok(failure.colliding>0)
 assert.equal(A.fits(good,all).shutOnCrate,480)
 assert.throws(()=>A.parse('[]'))
 assert.throws(()=>A.parse('{"worker":"missing"}'))
 const old=control()
 old.gateOccupied=old.gateClosed
 const blocked=A.fits(old,all)
 assert.equal(blocked.colliding,480)
 assert.deepEqual(blocked.overlaps,['crate+gateOccupied'])
 return {blocked:blocked.colliding,stamp:failure.colliding}
}
// Render both positive designs and one targeted occlusion where a correct
// colored box is completely covered by a bigger, opaque, neutral box.
function designs(){
 const hidden=control()
 hidden.worker=[[0,.3,0,.33,.30,.33,A.palette.worker],[0,.38,0,.55,.57,.55,'#193550']]
 return {ring:control(),solid:control(1),buried:hidden}
}
if(require.main===module)console.log(unit())
module.exports={unit,designs}
