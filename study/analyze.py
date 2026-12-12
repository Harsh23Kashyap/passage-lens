"""Paired accuracy and cluster bootstrap over saved inference rows."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
def interval(rows,field,arm):
    groups={}
    for r in rows:groups.setdefault(r[field],[]).append(int(r['arms'][arm]['correct'])-int(r['arms']['whole']['correct']))
    values=list(groups.values());sums=np.array([sum(x) for x in values]);counts=np.array([len(x) for x in values]);rng=np.random.default_rng(20261212);samples=[]
    for _ in range(10000):
        draw=rng.integers(0,len(values),len(values));samples.append(100*sums[draw].sum()/counts[draw].sum())
    return {'clusters':len(values),'interval_pp':np.quantile(samples,[.025,.975]).tolist()}
def main():
    p=argparse.ArgumentParser();p.add_argument('--input',default=str(ROOT/'results/first.jsonl'));p.add_argument('--output',default=str(ROOT/'results/summary.json'));a=p.parse_args();out=Path(a.output)
    if out.exists():raise SystemExit('Refusing to overwrite first analysis')
    rows=[json.loads(x) for x in Path(a.input).read_text().splitlines()];assert len(rows)==500
    result={'input_sha256':hashlib.sha256(Path(a.input).read_bytes()).hexdigest(),'cohorts':{}}
    for cohort in ['foil','poison']:
        subset=[r for r in rows if r['cohort']==cohort];assert len(subset)==250
        c={'n':250,'arms':{},'comparisons':{}}
        for arm in ['whole','nonoverlap','overlap']:
            correct=sum(r['arms'][arm]['correct'] for r in subset);c['arms'][arm]={'correct':correct,'accuracy':correct/250,'scored_windows':sum(sum(len(x) for x in r['arms'][arm]['scores']) for r in subset)}
        for arm in ['nonoverlap','overlap']:
            fixes=sum(not r['arms']['whole']['correct'] and r['arms'][arm]['correct'] for r in subset);losses=sum(r['arms']['whole']['correct'] and not r['arms'][arm]['correct'] for r in subset)
            c['comparisons'][arm]={'delta_pp':100*(fixes-losses)/250,'fixes':fixes,'losses':losses,'unchanged':250-fixes-losses,'title_bootstrap':interval(subset,'title_hash',arm),'query_bootstrap':interval(subset,'query_hash',arm)}
        result['cohorts'][cohort]=c
    out.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
if __name__=='__main__':main()
