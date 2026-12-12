"""Rebuild cluster bootstrap using score comparisons and scalar accumulation."""
import json,math
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
rows=[json.loads(x) for x in (ROOT/'results/first.jsonl').read_text().splitlines()];summary=json.loads((ROOT/'results/summary.json').read_text())
checks=0
for cohort in ['foil','poison']:
 for arm in ['nonoverlap','overlap']:
  for field,entry in [('title_hash','title_bootstrap'),('query_hash','query_bootstrap')]:
   grouped={}
   for row in rows:
    if row['cohort']!=cohort:continue
    score=lambda a:row['arms'][a]['document_scores'][1]>row['arms'][a]['document_scores'][0]
    grouped.setdefault(row[field],[]).append(int(score(arm))-int(score('whole')))
   groups=list(grouped.values());rng=np.random.default_rng(20261212);estimates=[]
   for _ in range(10000):
    draw=rng.integers(len(groups),size=len(groups));num=0;den=0
    for i in draw:num+=sum(groups[i]);den+=len(groups[i])
    estimates.append(100*num/den)
   estimates.sort();bounds=[]
   for p in [.025,.975]:
    x=(len(estimates)-1)*p;lo=math.floor(x);hi=math.ceil(x);bounds.append(estimates[lo]+(x-lo)*(estimates[hi]-estimates[lo]))
   actual=summary['cohorts'][cohort]['comparisons'][arm][entry];assert actual['clusters']==len(groups);assert all(abs(a-b)<1e-10 for a,b in zip(bounds,actual['interval_pp']));checks+=1
print(checks,'cluster intervals independently recomputed from numeric scores; scalar sums and explicit percentile interpolation, no analyzer imports.')
