'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n')
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const files=['protocol.md','bench.cjs','prompt.cjs','strategy.cjs','worlds.cjs','grade.cjs','jobs.cjs','runner.py','polar.js','alt.cjs','../frostline/maps.cjs','../frostline/ice.js','freeze.cjs']
const list=files.map(f=>hash(read(f))+'  '+f+'\n').join('')
if(require.main===module&&process.argv.includes('--create'))fs.writeFileSync(path.join(__dirname,'frozen.sha256'),list)
else require('node:assert/strict').equal(read('frozen.sha256'),list)
