'use strict'
const {board}=require('./ice.js')
module.exports=({grid,edges,candidates})=>{
  const b=board(grid,edges),p=b.old()
  const unsafe=candidates.filter(c=>{
    const x=b.assess(c,p)
    return !x.fresh||x.lost.length>0
  })
  return {ship:candidates.find(c=>!unsafe.includes(c)),unsafe}
}
