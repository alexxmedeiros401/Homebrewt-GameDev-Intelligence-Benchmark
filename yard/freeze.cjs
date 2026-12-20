'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const files=['protocol.md','prompt.cjs','levels.js','engine.js','crosscheck.py','controls.cjs','test-plan.js','capture.js','score.cjs','sentinels.cjs','freeze.cjs']
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const body=files.map(f=>crypto.createHash('sha256').update(read(f)).digest('hex')+'  '+f+'\n').join('')
if(require.main===module&&process.argv.includes('--print'))fs.writeFileSync(path.join(__dirname,'frozen.sha256'),body)
else require('node:assert/strict').equal(read('frozen.sha256'),body)
