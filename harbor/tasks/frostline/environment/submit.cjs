'use strict'
// This helper runs in the participant environment. The separate grader accepts JSON only.
const {readFileSync,writeFileSync}=require('node:fs')
const review=require('./review.cjs')
const maps=JSON.parse(readFileSync('maps.json','utf8'))
const responses=maps.map(({grid,edges,candidates})=>review({grid,edges,candidates}))
writeFileSync('review.json',JSON.stringify(responses)+'\n')
