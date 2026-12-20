'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {modes}=require('./cases.cjs')
const inputs=['protocol.md','cases.cjs','grade.cjs','capture.cjs','brief.cjs','freeze.cjs','../engine.js','../levels.js','../test-plan.js','../submitted.js','../spatial/rules.js','../spatial/render.js','../spatial/art.js','../../frostline/assets/three.js',...['01','02','03'].map(id=>'../spatial/pixels/'+id+'.json'),...modes.slice(1).flatMap(mode=>[...'ABCDEF'].map(k=>'images/'+mode+'/'+k+'.png'))]
function read(name){
 const b=fs.readFileSync(path.resolve(__dirname,name))
 return name.endsWith('.png')?b:b.toString('utf8').replace(/\r\n/g,'\n')
}
const rows=inputs.map(f=>crypto.createHash('sha256').update(read(f)).digest('hex')+'  '+f+'\n').join('')
if(require.main===module&&process.argv.includes('--print'))fs.writeFileSync(path.join(__dirname,'frozen.sha256'),rows)
else assert.equal(read('frozen.sha256'),rows)
