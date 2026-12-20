'use strict'
const fs=require('node:fs'),path=require('node:path')
const {digest}=require('./trial.cjs')
const files=['protocol.md','ice.js','crosscheck.cjs','maps.cjs','trial.cjs','local.py','controls.cjs','freeze.cjs']
const manifest=files.map(name=>digest(fs.readFileSync(path.join(__dirname,name),'utf8').replace(/\r\n/g,'\n'))+'  '+name+'\n').join('')
if(require.main===module&&process.argv.includes('--print'))process.stdout.write(manifest)
else require('node:assert/strict').equal(manifest,fs.readFileSync(path.join(__dirname,'frozen.sha256'),'utf8').replace(/\r\n/g,'\n'))
