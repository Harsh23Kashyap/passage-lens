# Passage windows help a little; truth remains unresolved

## Recorded experiment

All 250 released foil pairs and250 matched poison pairs from ColDeR, revision368a695c5593f5ee7fdd741706caad8dcf4696ac. Contriever-MSMARCOabe8c1493371369031bcb1e02acb754cf4e162fa on CPU float32, masked mean pooling, raw dot product. No gold tail/evidence/poison replacement enters ranking. Three prespecified policies; no parameter search after outcomes.

| Cohort | Whole | Ordinary windows | Overlapping windows |
|---|---:|---:|---:|
| No-answer foil |2/250 (0.8%)|18/250 (7.2%)|22/250 (8.8%)|
| False-answer poison |1/250 (0.4%)|5/250 (2.0%)|9/250 (3.6%)|

Success means strictly preferring document2; ties are unsuccessful. These are retrieval-pair outcomes, not generated-answer factuality.

The primary overlap-minus-whole difference on foil is **+8.0 percentage points**,20 fixes, 0 losses and 230 unchanged. The151-source-title-cluster 95% percentile interval is[4.6154,11.8776]pp; the223-query-cluster sensitivity interval is[4.7431,11.6]pp. On poison the difference is+3.2 pp,8 fixes, 0 losses and 242 unchanged; title interval[1.1494,5.8594]pp and query interval[1.1672,5.8594]pp. The mandatory ordinary-window control already reaches18/250foil and5/250poison: only4 additional successful pairs in each cohort separate the overlapping policy from that conventional control. We did not prospectively define or run a significance test for overlap-minus-ordinary and make no such claim.

Most pairs still fail:228/250 foil and241/250 poison under overlap. A higher relevance score cannot prove the selected statement true. This extension documents a limited retrieval improvement alongside a large unresolved failure; it is not a defense against misinformation or a new trained retriever.

## Work and validation

Protocol019c726, analysis/checker frozen228edc7, full inputs/checkpoint hashes frozen32a5ec4 before any checkpoint forward pass. Model download completed before inference; no outcome-conditioned alternative model was substituted.

The run encoded 1,687 unique sequences / 192,633 tokens after exact token-sequence deduplication. First inference 49.33 seconds, fresh 48.47 seconds on this machine; these are complete combined-arm times, not isolated policy speed measurements. Foil evaluates 500 whole-document scores, 844 ordinary-window scores and 1,106 overlapping-window scores; poison 500 / 845 / 1,107. Windowing is not a cost-matched comparison. Maximum 128 total tokens per passage,126 content plus two specials; strides 126/63 with final end-anchored window. Whole-documentfirst 510 content tokens plus specials. The final anchored ordinary window can overlap the preceding window.

All500 fresh numeric records are byte-identical to the first run. An independent checker, with no runner/analyzer imports, verifies every source identity, document hash, per-window maximum, strict preference and aggregate paired change. A second scalar-accumulation checker recomputes all 8 cluster-bootstrap intervals from numeric score comparisons and explicit percentile interpolation. Neither checker is an independently implemented neural encoder; fresh inference uses the same model/scorer. Exact source hashes were verified against pinned upstream files.

Token-window coverage controls passed both strides at every input length 1..1024. The tokenizer issued a raw-input length warning for an untruncated 600-token document during segmentation; raw long IDs are never forwarded intact. The runner forms bounded windows or truncates whole inputs before model calls. No inference exception occurred. Original warning and complete first log remain preserved.

## Scope

Released synthetic stress pairs, one retriever and one CPU stack; not a natural retrieval traffic sample, cross-model benchmark, trained repair, full paper replication, semantic truth verifier or end-to-end RAG result. Queries repeat,151 source titles and 223 unique queries per cohort; source-title uncertainty is mandatory and query-cluster sensitivity retained. Model fine-tuning or additional checkpoints were not tested. Paper's published whole-foil 0.8% matches this run numerically, but poison differs; no exact paper-table reproduction claim.

No explicit dataset license was exposed by the dataset card/code tree. Full upstream documents/notebooks/model weights stay private; public artifacts contain our own implementation, source hashes and numeric derived results. The browser can verify and display a reader's locally acquired original file without uploading it. A source-bound review note/export is a personal interpretation, separate from saved inference.

## Research connection and next test

The paper establishes compounded brevity/position/literal/repetition vulnerability. The extension checks a practical passage-aggregation response under both missing-answer and false-answer stress. A useful next experiment would compare learned entailment or provenance verification at matched inference cost on a new held-out, explicitly licensed benchmark. That is unrun; no benefit is assumed.
