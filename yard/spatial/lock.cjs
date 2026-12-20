'use strict'
const files=['brief.cjs','protocol.md','rules.js','render.js','render.cjs','checks.cjs','lock.cjs','../engine.js','../test-plan.js','../levels.js','../scores.json','../../frostline/assets/three.js']
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const body=files.map(f=>crypto.createHash('sha256').update(read(f)).digest('hex')+'  '+f+'\n').join('')
if(require.main===module&&process.argv.includes('--print'))fs.writeFileSync(path.join(__dirname,'frozen.sha256'),body)
else require('node:assert/strict').equal(read('frozen.sha256'),body)
