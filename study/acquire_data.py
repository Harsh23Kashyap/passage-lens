"""Download pinned upstream benchmark privately and enforce frozen source hashes."""
import hashlib,json,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];metadata=json.loads((ROOT/'environment/SOURCES.json').read_text());folder=ROOT/'sources';folder.mkdir(exist_ok=True)
for cohort in ['foil','poison']:
 name=f'hf-test-{cohort}.jsonl';target=folder/name;url=f'https://huggingface.co/datasets/mohsenfayyaz/ColDeR/resolve/{metadata["dataset_revision"]}/test/{cohort}.jsonl'
 if not target.exists():
  with urllib.request.urlopen(url,timeout=60) as r:body=r.read()
  assert hashlib.sha256(body).hexdigest()==metadata['files'][name];target.write_bytes(body)
 assert hashlib.sha256(target.read_bytes()).hexdigest()==metadata['files'][name]
print('Both pinned upstream datasets match frozen hashes; source passages remain outside public artifact.')
