"""Independent saved-score arithmetic and source binding; no study imports."""
import hashlib,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def main():
    rows=[json.loads(x) for x in (ROOT/'results/first.jsonl').read_text().splitlines()];assert len(rows)==500;summary=json.loads((ROOT/'results/summary.json').read_text());assert summary['input_sha256']==hashlib.sha256((ROOT/'results/first.jsonl').read_bytes()).hexdigest()
    for cohort in ['foil','poison']:
        saved=[x for x in rows if x['cohort']==cohort];source=[json.loads(x) for x in (ROOT/f'sources/hf-test-{cohort}.jsonl').read_text().splitlines()];assert len(source)==len(saved)==250
        for index,(row,orig) in enumerate(zip(saved,source)):
            assert row['index']==index and row['source_id']==orig['id']
            for field in ['title','query']:assert row[field+'_hash']==hashlib.sha256(orig[field].encode()).hexdigest()
            assert row['document_hashes']==[hashlib.sha256(orig[f'document_{i}'].encode()).hexdigest() for i in [1,2]]
            for arm,a in row['arms'].items():
                for d,values in enumerate(a['scores']):
                    assert values and all(math.isfinite(v) for v in values);assert a['document_scores'][d]==sorted(values)[-1];assert a['winning_windows'][d]==values.index(max(values))
                assert a['margin']==a['document_scores'][1]-a['document_scores'][0];assert a['correct']==(a['margin']>0)
        c=summary['cohorts'][cohort]
        for arm in ['whole','nonoverlap','overlap']:
            correct=sum(r['arms'][arm]['document_scores'][1]>r['arms'][arm]['document_scores'][0] for r in saved)
            assert c['arms'][arm]['correct']==correct and c['arms'][arm]['accuracy']==correct/250
        for arm in ['nonoverlap','overlap']:
            pairs=[(r['arms']['whole']['correct'],r['arms'][arm]['correct']) for r in saved];fixes=pairs.count((False,True));losses=pairs.count((True,False));v=c['comparisons'][arm];assert (v['fixes'],v['losses'],v['unchanged'])==(fixes,losses,250-fixes-losses);assert v['delta_pp']==100*(fixes-losses)/250
    print('All500 source bindings, window maxima, preferences and paired aggregate counts independently checked. Bootstrap bounds require separate validation; no forward-pass independence claim.')
if __name__=='__main__':main()
