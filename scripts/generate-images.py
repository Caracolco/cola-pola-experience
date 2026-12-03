#!/usr/bin/env python3
"""Genera la fotografía gastronómica del proyecto con FLUX.1 [schnell] (Apache-2.0)
alojado en NVIDIA API Catalog (ai.api.nvidia.com). La autenticación la inyecta el
proxy del entorno; NUNCA escribas una API key aquí.

Uso: python3 scripts/generate-images.py [--only id1,id2] [--force]
Salida: assets/generated/raw/<id>.jpg + assets/generated/provenance.json
"""
import base64, concurrent.futures as cf, json, os, sys, time, urllib.request, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, "scripts", "image-prompts.json"), encoding="utf8"))
OUT = os.path.join(ROOT, "assets", "generated", "raw")
os.makedirs(OUT, exist_ok=True)
args = sys.argv[1:]
only = set(args[args.index("--only") + 1].split(",")) if "--only" in args else None
force = "--force" in args
KEY = os.environ.get("NVIDIA_API_KEY", "proxy-injected")

def gen(img):
    path = os.path.join(OUT, img["id"] + ".jpg")
    if os.path.exists(path) and not force:
        return img["id"], "skip"
    prompt = f'{cfg["style"]}. {img["subject"]}.'
    body = json.dumps({"prompt": prompt, "width": img["w"], "height": img["h"], "steps": 4}).encode()
    req = urllib.request.Request(cfg["endpoint"], data=body, headers={
        "Authorization": f"Bearer {KEY}", "Content-Type": "application/json", "Accept": "application/json"})
    for attempt in range(4):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=150))
            art = r["artifacts"][0]
            if art.get("finishReason") not in (None, "SUCCESS"):
                raise RuntimeError("finishReason=" + str(art.get("finishReason")))
            open(path, "wb").write(base64.b64decode(art["base64"]))
            return img["id"], {"prompt": prompt, "model": cfg["model"], "width": img["w"], "height": img["h"],
                               "steps": 4, "generated_at": datetime.datetime.now(datetime.UTC).isoformat()}
        except Exception as e:  # noqa
            time.sleep(4 * (attempt + 1))
            err = str(e)
    return img["id"], "error: " + err

prov_path = os.path.join(ROOT, "assets", "generated", "provenance.json")
prov = json.load(open(prov_path)) if os.path.exists(prov_path) else {}
todo = [i for i in cfg["images"] if not only or i["id"] in only]
with cf.ThreadPoolExecutor(max_workers=4) as ex:
    for iid, res in ex.map(gen, todo):
        if isinstance(res, dict):
            prov[iid] = res
        print(iid, "ok" if isinstance(res, dict) else res, flush=True)
json.dump(prov, open(prov_path, "w"), indent=2, ensure_ascii=False)
