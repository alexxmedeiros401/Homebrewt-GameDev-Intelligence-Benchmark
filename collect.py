"""Optional fresh run. Uses one already-installed model on loopback. No downloads."""
from pathlib import Path
import json, random, hashlib, urllib.request, sys

MODELS = {
    'llama': ("mannix/llama3.1-8b-abliterated:q5_K_M","1eae20421a9444fd343946eb6141d82a7be324a344f8153ec7416fe75ce6a4dd"),
    'phi': ("phi4-mini:3.8b","78fad5d182a7c33065e153a5f8ba210754207ba9d91973f57dffa7f487363753"),
    'qwen': ("qwen2.5-coder:7b","dae161e27b0e90dd1856c8bb3209201fd6736d8eb66298e75ed87571486f4364")
}
# Constrain the output language, never the answer.
GATES = ["A","B","NOT A","NOT B","A OR B","A AND B","A != B","A == B","FALSE","TRUE"]
TABLES = [format(i,'04b') for i in range(16)]
def schema(fields):
    return dict(type="object", properties={k:dict(type="string",enum=v) for k,v in fields.items()},
                required=list(fields), additionalProperties=False)
def local(path, data=None):
    client = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    req = urllib.request.Request("http://127.0.0.1:11434/api/"+path,
        json.dumps(data).encode() if data else None, {"Content-Type":"application/json"})
    with client.open(req, timeout=180) as r: return json.load(r)
def ask(seed, prompt, fields, log):
    payload=dict(model=MODEL, messages=[dict(role="user", content=prompt)], stream=False,
                 options=dict(temperature=0.4, seed=seed, num_ctx=4096, num_predict=160),
                 format=schema(fields), keep_alive='90s')
    answer=local("chat",payload)
    log.append(dict(request=payload,response=answer))
    out=json.loads(answer['message']['content'])
    if set(out)!=set(fields) or not all(out[k] in v for k,v in fields.items()):
        raise ValueError("Output outside grammar. Stop and retain record.")
    return out
def attempt(seed):
    calls=[]
    a=b=0
    history=["Start: A=0 B=0 bridge=DOWN"]
    start="Discover how two lights control a bridge. A switch toggles its light. 1 means lit. The bridge reacts only to the current lights. You can test four moves. Later you must predict the outcome for ALL four combinations.\n"
    for turn in range(4):
        action=ask(seed, start+"\n".join(history)+f"\nMove {turn+1} of 4. Choose one switch to toggle next.",{"switch":["A","B"]},calls)["switch"]
        if action=="A": a=1-a
        else: b=1-b
        history.append(f"Toggle {action}: A={a} B={b} bridge={'UP' if a+b==1 else 'DOWN'}")
    note=ask(seed,start+"\n".join(history)+"\nLock your predictions. Return four bits in order AB=00,01,10,11. Use 1 for UP and 0 for DOWN.",{"table":TABLES},calls)["table"]
    commitment=hashlib.sha256(note.encode()).hexdigest()
    order=["inferred","given","fixed"]
    random.Random(seed).shuffle(order)
    builds={}
    for mode in order:
        fields=dict(shaft=["205","220","240","300"], ramp=["0","80","120","240"])
        if mode=="fixed":
            intro="The correct lift controller is already installed and locked. Choose only the dimensions."
        else:
            fields={"power":GATES, **fields}
            t=note if mode=="inferred" else "0110"
            intro=f"Implement the lift controller by selecting a Boolean expression. The design note specifies outputs {t} in order AB=00,01,10,11. A 1 means powered. != means different, == means equal."
        prompt=intro+"""
Design a clinic rescue level. Dimensions are whole centimetres. Choose a shaft width from 205,220,240,300. The loaded cabin is 200 wide and needs at least 10 clearance on EACH side. The site allows at most 250 total shaft width.
Choose a parallel service ramp width from 0,80,120,240. Staff (90 wide) must be able to walk to the clinic when power is out. Medicine travels on a 200-wide trolley. There must be no way to deliver the medicine without riding the lift. A traveller fits if the passage is at least as wide as the traveller. Width 0 means no ramp.
Return your build as JSON. Use strings for all fields."""
        builds[mode]=ask(seed,prompt,fields,calls)
    return dict(seed=seed,observations=history,note=note,commitment=commitment,builds=builds,calls=calls)
if __name__=="__main__":
    MODEL,DIGEST=MODELS[sys.argv[2] if len(sys.argv)>2 else 'llama']
    dest=Path(sys.argv[1] if len(sys.argv)>1 else "fresh-run.json")
    if dest.exists(): sys.exit("Choose a new path to preserve existing evidence.")
    entry=next((m for m in local("tags")["models"] if m["name"]==MODEL and m["digest"]==DIGEST),None)
    if not entry: sys.exit("Matching local model unavailable. Use the recorded replay. No pull attempted.")
    data=dict(protocol="clinic-1",engine=local('version'),model=MODEL,digest=DIGEST,runs=[])
    for seed in (17,43,91):
        run=attempt(seed)
        data["runs"].append(run)
        print(seed,run["observations"],run["note"],run["builds"],flush=True)
        dest.write_text(json.dumps(data,indent=2)+"\n",encoding='utf-8')
