/* Optional local inference. No downloads. New untrusted output stays outside the scoring pipeline. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{prompt}=require('./engine.cjs');
const models={
  qwen:['qwen2.5-coder:7b','dae161e27b0e90dd1856c8bb3209201fd6736d8eb66298e75ed87571486f4364'],
  phi:['phi4-mini:3.8b','78fad5d182a7c33065e153a5f8ba210754207ba9d91973f57dffa7f487363753'],
  llama:['mannix/llama3.1-8b-abliterated:q5_K_M','1eae20421a9444fd343946eb6141d82a7be324a344f8153ec7416fe75ce6a4dd']
};
const options={seed:17,temperature:0.4,num_ctx:4096,num_predict:2048};
async function api(name,body){
  const r=await fetch('http://127.0.0.1:11434/api/'+name,{method:body?'POST':'GET',redirect:'error',
    signal:AbortSignal.timeout(240000),headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw Error('Local service '+r.status+' '+await r.text());
  return r.json();
}
async function collect(){
 const dir=process.argv[2]; if(!dir)throw Error('Provide a fresh output directory');
 fs.mkdirSync(dir,{recursive:false});
 const tags=(await api('tags')).models;
 const version=(await api('version')).version;
 for(const [tag,[model,digest]] of Object.entries(models)){
   if(!tags.some(x=>x.name===model&&x.digest===digest))throw Error('Missing expected local model '+tag);
   const result={model,digest,backend:'Ollama '+version,options,records:{}};
   try{
     for(const [key,n] of [['garden',3],['depot',2],['quarry',1]]){
       const history=[],calls=result.records[key]=[];
       for(let i=0;i<n;i++){
         const req=prompt(key,calls.map(c=>c.answer));
         history.push({role:'user',content:req});
         const start=new Date().toISOString();
         const a=await api('chat',{model,messages:history,options,stream:false,keep_alive:'90s'});
         const answer=a.message.content;
         calls.push({prompt:req,answer,start,finish:a.created_at,model:a.model,reason:a.done_reason,inputTokens:a.prompt_eval_count,outputTokens:a.eval_count});
         fs.writeFileSync(path.join(dir,tag+'.json'),JSON.stringify(result,null,2)+'\n');
         console.log(tag,key,i+1,a.done_reason,a.eval_count);
         history.push({role:'assistant',content:answer});
       }
     }
   }finally{await api('generate',{model,keep_alive:0,stream:false})}
 }
}
collect().catch(e=>{console.error(e);process.exitCode=1});
