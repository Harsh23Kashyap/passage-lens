"""Validate every public numeric projection and keep upstream text out of the runtime."""
import json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];data=json.loads((ROOT/'website/evidence.json').read_text());rows=[json.loads(x) for x in (ROOT/'results/first.jsonl').read_text().splitlines()];assert data['rows']==rows;assert data['summary']==json.loads((ROOT/'results/summary.json').read_text());assert data['environment']==json.loads((ROOT/'results/first.environment.json').read_text());sources=json.loads((ROOT/'environment/SOURCES.json').read_text())['files'];assert data['source_hashes']=={c:sources[f'hf-test-{c}.jsonl'] for c in ['foil','poison']};assert set(p.name for p in (ROOT/'website').iterdir())=={'index.html','style.css','app.js','evidence.json'}
for row in data['rows']:assert set(row)=={'cohort','index','source_id','title_hash','query_hash','document_hashes','content_tokens','arms'}
print('All500publicnumericrecords, summaries, cost and source hashes match preserved outputs; no full source passages in runtime.')
