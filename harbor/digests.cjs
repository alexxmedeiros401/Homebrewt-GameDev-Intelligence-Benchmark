'use strict'
// Match Harbor 0.30.0 Packager.compute_content_hash for these self-contained
// task directories. No ignored build files are present in a fresh checkout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const digest=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
const manifest=fs.readFileSync(path.join(__dirname,'dataset.toml'),'utf8').replace(/\r\n/g,'\n')
const dir=path.join(__dirname,'tasks')
for(const task of fs.readdirSync(dir)){
 const root=path.join(dir,task)
 if(!fs.statSync(root).isDirectory())continue
 const files=fs.readdirSync(root,{recursive:true}).filter(p=>fs.statSync(path.join(root,p)).isFile())
   .map(p=>p.split(path.sep).join('/')).sort()
 const hash=digest(files.map(p=>p+'\0'+digest(fs.readFileSync(path.join(root,p)))+'\n').join(''))
 assert(manifest.includes('name = "homebrewt/'+task+'"\ndigest = "sha256:'+hash+'"'),task+' changed')
 console.log('Verified',task,files.length,'files',hash.slice(0,12))
}
