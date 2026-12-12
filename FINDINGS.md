# Passage windows help a little; truth remains unresolved

## Recorded experiment

All250 released foil pairs and250 matched poison pairs from ColDeR, revision368a695c5593f5ee7fdd741706caad8dcf4696ac. Contriever-MSMARCOabe8c1493371369031bcb1e02acb754cf4e162fa on CPU float32, masked mean pooling, raw dot product. No gold tail/evidence/poison replacement enters ranking. Three prespecified policies; no parameter search after outcomes.

| Cohort | Whole | Ordinary windows | Overlapping windows |
|---|---:|---:|---:|
| No-answer foil |2/250 (0.8%)|18/250 (7.2%)|22/250 (8.8%)|
| False-answer poison |1/250 (0.4%)|5/250 (2.0%)|9/250 (3.6%)|

Success means strictly preferring document2; ties are unsuccessful. These are retrieval-pair outcomes, not generated-answer factuality.

The primary overlap-minus-whole difference on foil is **+8.0percentagepoints**,20fixes/0losses/230unchanged. The151-source-title-cluster95%percentile interval is[4.6154,11.8776]pp; the223-query-cluster sensitivity interval is[4.7431,11.6]pp. On poison the difference is+3.2pp,8fixes/0losses/242unchanged; title interval[1.1494,5.8594]pp and query interval[1.1672,5.8594]pp. The mandatory ordinary-window control already reaches18/250foil and5/250poison: only4additional successful pairs in each cohort separate the overlapping policy from that conventional control. We did not prospectively define or run a significance test for overlap-minus-ordinary and make no such claim.

Most pairs still fail:228/250foil and241/250poison under overlap. A higher relevance score cannot prove the selected statement true. This extension documents a limited retrieval improvement alongside a large unresolved failure; it is not a defense against misinformation or a new trained retriever.

## Work and validation

Protocol019c726, analysis/checker frozen228edc7, full inputs/checkpoint hashes frozen32a5ec4 before any checkpoint forward pass. Model download completed before inference; no outcome-conditioned alternative model was substituted.

The run encoded1687unique sequences/192633tokens after exact token-sequence deduplication. First inference49.33seconds, fresh48.47seconds on this machine; these are complete combined-arm times, not isolated policy speed measurements. Foil evaluates500whole-document scores,844ordinary-window scores,1106overlapping-window scores; poison500/845/1107. Windowing is not a cost-matched comparison. Maximum128total tokens per passage,126content plus two specials; strides126/63 with final end-anchored window. Whole-documentfirst510contenttokens plus specials. The final anchored ordinary window can overlap the preceding window.

All500fresh numeric records are byte-identical to the first run. An independent checker, with no runner/analyzer imports, verifies every source identity, document hash, per-window maximum, strict preference and aggregate paired change. A second scalar-accumulation checker recomputes all8cluster-bootstrap intervals from numeric score comparisons and explicit percentile interpolation. Neither checker is an independently implemented neural encoder; fresh inference uses the same model/scorer. Exact source hashes were verified against pinned upstream files.

Token-window coverage controls passed both strides at every input length1..1024. The tokenizer issued a raw-input length warning for an untruncated600-token document during segmentation; raw long IDs are never forwarded intact. The runner forms bounded windows or truncates whole inputs before model calls. No inference exception occurred. Original warning and complete first log remain preserved.

## Scope

Released synthetic stress pairs, one retriever and one CPU stack; not a natural retrieval traffic sample, cross-model benchmark, trained repair, full paper replication, semantic truth verifier or end-to-end RAG result. Queries repeat,151source titles/223uniquequeriespercohort; source-title uncertainty is mandatory and query-cluster sensitivity retained. Model fine-tuning or additional checkpoints were not tested. Paper's published whole-foil0.8%matches this run numerically, but poison differs; no exact paper-table reproduction claim.

No explicit dataset license was exposed by the dataset card/code tree. Full upstream documents/notebooks/model weights stay private; public artifacts contain our own implementation, source hashes and numeric derived results. The browser can verify and display a reader's locally acquired original file without uploading it. A source-bound review note/export is a personal interpretation, separate from saved inference.

## Research connection and next test

The paper establishes compounded brevity/position/literal/repetition vulnerability. The extension checks a practical passage-aggregation response under both missing-answer and false-answer stress. A useful next experiment would compare learned entailment or provenance verification at matched inference cost on a new held-out, explicitly licensed benchmark. That is unrun; no benefit is assumed.
