"""Post hoc response-format diagnostic. Reuses the collected observations. Never alters the build scores."""
import collect as c
from pathlib import Path
import json,sys
base=Path(__file__).resolve().parent
dest=Path(sys.argv[1] if len(sys.argv)>1 else 'fresh-probe.json')
if dest.exists(): sys.exit('Choose a new output file.')
results=[]
for tag,file in [('qwen','qwen'),('phi','phi'),('llama','runs')]:
    c.MODEL,digest=c.MODELS[tag]
    d=json.loads((base/(file+'.json')).read_text(encoding='utf-8'))
    if not any(x['name']==c.MODEL and x['digest']==digest for x in c.local('tags')['models']): sys.exit('Missing local model')
    for r in d['runs']:
        log=[]
        p=r['calls'][4]['request']['messages'][0]['content'].split('Lock your predictions.')[0]
        p+='Lock your predictions. For each input pair AB=00,01,10,11 return UP or DOWN in fields state00, state01, state10, state11 respectively.'
        fields={'state'+ab:['UP','DOWN'] for ab in ['00','01','10','11']}
        response=c.ask(r['seed'],p,fields,log)
        alt=''.join('1' if response[k]=='UP' else '0' for k in fields)
        print(tag,r['seed'],r['note'],alt,flush=True)
        results.append(dict(model=c.MODEL,digest=digest,seed=r['seed'],original=r['note'],alternative=alt,call=log[0]))
        dest.write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
    c.local("generate",dict(model=c.MODEL,keep_alive=0,stream=False))
