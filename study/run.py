"""Frozen whole-document and passage-window scoring; no gold fields used in scoring."""
import argparse,hashlib,json,os,platform,time
from pathlib import Path
import torch
from transformers import AutoModel,AutoTokenizer
ROOT=Path(__file__).resolve().parents[1]
MODEL='facebook/contriever-msmarco';REVISION='abe8c1493371369031bcb1e02acb754cf4e162fa'
def windows(ids,stride):
    if len(ids)<=126:return [ids]
    starts=list(range(0,len(ids)-126+1,stride))
    if starts[-1]!=len(ids)-126:starts.append(len(ids)-126)
    return [ids[i:i+126] for i in starts]
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--output',required=True);args=parser.parse_args();out=Path(args.output)
    if out.exists():raise SystemExit('Refusing to overwrite existing inference output')
    torch.set_num_threads(8);torch.manual_seed(0)
    tokenizer=AutoTokenizer.from_pretrained(MODEL,revision=REVISION,local_files_only=True)
    model=AutoModel.from_pretrained(MODEL,revision=REVISION,local_files_only=True).eval().to('cpu')
    cases=[]
    for cohort in ['foil','poison']:
        for index,line in enumerate((ROOT/f'sources/hf-test-{cohort}.jsonl').read_text().splitlines()):
            row=json.loads(line);cases.append((cohort,index,row))
    plans={};cache={}
    def register(ids):
        seq=tuple(ids);cache.setdefault(seq,None);return seq
    for cohort,index,row in cases:
        q=register(tokenizer(row['query'],truncation=True,max_length=512)['input_ids']);docs=[]
        for field in ['document_1','document_2']:
            ids=tokenizer(row[field],add_special_tokens=False)['input_ids'];whole=register(tokenizer.build_inputs_with_special_tokens(ids[:510]));arms={}
            for name,stride in [('nonoverlap',126),('overlap',63)]:arms[name]=[register(tokenizer.build_inputs_with_special_tokens(x)) for x in windows(ids,stride)]
            docs.append({'whole':[whole],**arms,'content_tokens':len(ids)})
        plans[(cohort,index)]=(q,docs)
    sequences=list(cache);start=time.monotonic()
    with torch.inference_mode():
        for offset in range(0,len(sequences),8):
            batch=sequences[offset:offset+8];padded=tokenizer.pad({'input_ids':[list(x) for x in batch]},padding=True,return_tensors='pt');hidden=model(**padded).last_hidden_state;mask=padded['attention_mask'];emb=hidden.masked_fill(~mask[...,None].bool(),0.).sum(dim=1)/mask.sum(dim=1)[...,None]
            for seq,vector in zip(batch,emb):cache[seq]=vector.clone()
            if offset%80==0:print(offset,'/',len(sequences),'encoded',flush=True)
    metadata={'model':MODEL,'revision':REVISION,'device':'cpu','threads':8,'torch':torch.__version__,'python':platform.python_version(),'unique_sequences':len(sequences),'encoded_tokens':sum(len(x) for x in sequences),'seconds':time.monotonic()-start,'pooling':'attention-masked mean including special tokens; unnormalized raw dot product','window_content_tokens':126,'window_total_max_tokens':128,'overlap_stride':63,'whole_max_tokens':512}
    with out.open('x') as stream:
        for cohort,index,row in cases:
            q,docs=plans[(cohort,index)];arms={}
            for arm in ['whole','nonoverlap','overlap']:
                scores=[[float(torch.dot(cache[q],cache[seq])) for seq in d[arm]] for d in docs];tops=[max(x) for x in scores];arms[arm]={'scores':scores,'winning_windows':[x.index(max(x)) for x in scores],'document_scores':tops,'margin':tops[1]-tops[0],'correct':tops[1]>tops[0]}
            record={'cohort':cohort,'index':index,'source_id':row['id'],'title_hash':hashlib.sha256(row['title'].encode()).hexdigest(),'query_hash':hashlib.sha256(row['query'].encode()).hexdigest(),'document_hashes':[hashlib.sha256(row[f'document_{i}'].encode()).hexdigest() for i in [1,2]],'content_tokens':[d['content_tokens'] for d in docs],'arms':arms}
            stream.write(json.dumps(record,sort_keys=True)+'\n');stream.flush()
    out.with_suffix('.environment.json').write_text(json.dumps(metadata,indent=2)+'\n');print(metadata,flush=True)
if __name__=='__main__':main()
