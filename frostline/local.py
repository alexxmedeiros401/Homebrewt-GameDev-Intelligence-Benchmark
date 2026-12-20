"""Optional local comparison. Uses only three pre-installed, digest-pinned Ollama models."""
from pathlib import Path
import json,sys,subprocess,urllib.request
MODELS = {
    'phi': ("phi4-mini:3.8b","78fad5d182a7c33065e153a5f8ba210754207ba9d91973f57dffa7f487363753"),
    'qwen': ("qwen2.5-coder:7b","dae161e27b0e90dd1856c8bb3209201fd6736d8eb66298e75ed87571486f4364"),
    'llama': ("mannix/llama3.1-8b-abliterated:q5_K_M","1eae20421a9444fd343946eb6141d82a7be324a344f8153ec7416fe75ce6a4dd")
}
def local(q,data=None):
    opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req=urllib.request.Request('http://127.0.0.1:11434/api/'+q,
        None if data is None else json.dumps(data).encode(),{'Content-Type':'application/json'})
    with opener.open(req,timeout=180) as r:return json.load(r)
def run(out):
    out.mkdir(parents=True,exist_ok=True)
    installed={m['name']:m['digest'] for m in local('tags')['models']}
    cases=json.loads(subprocess.check_output(['node','-e',
        "const t=require('./trial.cjs');console.log(JSON.stringify(t.prepare().order.map(r=>({id:r.id,c:r.candidates,text:t.prompt(r,'direct')}))))"],
        cwd=Path(__file__).resolve().parent))
    for k,(model,digest) in MODELS.items():
        assert installed.get(model)==digest, 'Check model version'
        for i,case in enumerate(cases):
            path=out/(k+'-'+case['id']+'.json')
            if path.exists():continue
            choice=dict(type='string',enum=case['c'])
            schema=dict(type='object',properties=dict(ship=choice,unsafe=dict(
                type='array',items=choice,maxItems=len(case['c']))),
                required=['ship','unsafe'],additionalProperties=False)
            request=dict(model=model,messages=[dict(role='user',content=case['text'])],stream=False,
                options=dict(temperature=0.4,seed=1701+i,num_ctx=4096,num_predict=320),
                format=schema,keep_alive='2m' if i+1<len(cases) else 0)
            r=local('chat',request)
            record=dict(id=case['id'],mode=k,model=model,digest=digest,prompt=case['text'],
                options=request['options'],schema=schema,reply=r['message']['content'],
                finish=r.get('done_reason'),inputTokens=r.get('prompt_eval_count'),outputTokens=r.get('eval_count'))
            path.write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')
            print(k,case['id'],r.get('done_reason'),r.get('eval_count'),flush=True)
if __name__=='__main__': run(Path(sys.argv[1] if len(sys.argv)>1 else 'fresh-records'))
