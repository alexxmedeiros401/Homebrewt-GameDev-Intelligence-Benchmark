'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {hash}=require('./cases.cjs')
const names=['protocol.md','cases.cjs','render.cjs','brief.cjs','grade.cjs','lock.cjs','../ice.js','../maps.cjs','../crosscheck.cjs','../results.csv','../scene.js','../assets/three.js',...[...'ABCDEFGHIJKL'].map(ch=>'frames/'+ch+'.png')]
function digest(){
 const body=names.map(name=>{
   const buf=fs.readFileSync(path.join(__dirname,name))
   return hash(name.endsWith('.png')?buf:buf.toString('utf8').replace(/\r\n/g,'\n'))+'  '+name
 }).join('\n')+'\n'
 const file=path.join(__dirname,'frozen.sha256')
 if(require.main===module&&process.argv.includes('--init'))fs.writeFileSync(file,body,{flag:'wx'})
 else assert.equal(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n'),body)
}
digest()
