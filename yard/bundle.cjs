'use strict'
// Only wrap recorded source as text. The participant code is reviewed
// separately and runs in a browser, never during the command-line check.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {codes}=require('./verify.cjs'),{hash}=require('./controls.cjs')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const manifest=JSON.parse(read('reviewed.json'))
assert.equal(read('launch.sha256').trim(),manifest[0]+'  release-1.reply')
const body=[1,2].map(n=>{
 const rec=JSON.parse(read('records/release-'+n+'.json'))
 assert.equal(hash(rec.reply),manifest[n-1])
 return '(()=>{\n'+codes(n)+'\nreturn {initial,move,draw'+(n===2?',migrate,choose':'')+'};\n})()'
})
const content="'use strict'\n// Reviewed submissions followed by aggregate measurements. See records and bundle.cjs.\nconst ENTRIES=[\n"+body.join(',\n')+"\n]\nconst REPORT="+JSON.stringify(JSON.parse(read('scores.json')))+"\n"
if(process.argv.includes('--write'))fs.writeFileSync(path.join(__dirname,'submitted.js'),content)
else assert.equal(hash(read('submitted.js')),hash(content))
console.log('Browser game matches both reviewed sources and archived report.')
