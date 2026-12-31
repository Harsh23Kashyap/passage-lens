# Passage Lens

A controlled extension of **Collapse of Dense Retrievers** (Fayyaz, Modarressi, Schütze and Peng, ACL 2025): can passage scoring help with document dilution without confusing similarity and truth?

[Interactive review desk](https://harsh23kashyap.github.io/passage-lens/)

Across 250 released answer-free distractor pairs, overlapping windows raise strict evidence-document preference from 2 to 22. Across 250 false-answer distractor pairs, preference rises from 1 to 9. Most pairs still fail. Ordinary passage windows reach 18 and 5 pairs, respectively. This is a limited retrieval result, not factual verification.

`PROTOCOL.md` predates inference; `FINDINGS.md` explains exact results/uncertainty/cost/limits. `PAPER_NOTES.md` records the full 17-page reading. First and fresh numeric records are preserved in `results/`; the fresh run is byte-identical. Three sealed result manifests protect first outputs, analysis and independent/fresh checks. `RUN_FREEZE.json` seals the protocol, implementation, dataset hashes and checkpoint manifest before the first forward pass.

## Reproduce

Python 3.11, PyTorch 2.2.2, Transformers 4.39.3, NumPy 1.26.4. The pinned checkpoint is `facebook/contriever-msmarco@abe8c1493371369031bcb1e02acb754cf4e162fa`; acquire through Hugging Face into the local cache. No custom remote code is needed. Source datasets download privately from the pinned upstream revision and are hash checked.

```sh
python study/acquire_data.py
python study/check_seals.py
python study/check_results.py
python study/check_intervals.py
python study/check_site.py
# Optional fresh inference; never overwrite first outputs:
python study/run.py --output results/another-fresh.jsonl
python -m http.server 8000 --directory website
```

Independent checks validate saved-score arithmetic, source bindings and cluster intervals; they are not a separate neural encoder implementation. CI validates recorded evidence, without rerunning checkpoint inference. Model acquisition and full 17-page paper/notebook downloads are private and excluded from this repository. No full benchmark passages or model weights are redistributed.

The application shows both cohorts, all three policies, paired margin scatter plots, window scores and a personal review/export workflow. A locally selected upstream JSONL must match its frozen full-file hash before source text appears. Source text stays in the browser session. Notes are stored in that browser; no email is sent.

## Sources

[Paper](https://aclanthology.org/2025.acl-long.447/), [dataset](https://huggingface.co/datasets/mohsenfayyaz/ColDeR), [author code](https://github.com/mohsenfayyaz/ColDeR), [retriever](https://huggingface.co/facebook/contriever-msmarco). Independent study, no author endorsement.

Harsh Kashyap
