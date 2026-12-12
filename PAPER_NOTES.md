# Reading: Collapse of Dense Retrievers

Fayyaz, Modarressi, Schütze and Peng, ACL 2025, arXiv2503.05037v2. Full17pages/1208layoutlines read through all references and appendix tables/figure captions. Wide token-attribution labels were reread with normalized whitespace after an output truncation. Download hash and upstream code pin are in the private reading ledger.

## What the paper establishes

The controlled pairs are formed from Re-DocRED. In most individual bias comparisons both texts contain the answer; preference is not factual correctness. In foil pairs document1 lacks the evidence, while document2 contains it among eight unrelated sentences. The poison cohort adds a contextually plausible false replacement for the tail entity. A retrieval success means score(document2)>score(document1), with strict ties counted unsuccessful. The released evaluator uses the model's raw dot product, then a paired score t-test and strict pair accuracy.

Five underlying effects are distinguished: answer presence, position, literal naming, brevity and repeated head entities. Their combination severely harms retrieval preference. The paper's RAG experiments use GPT-4o both as generator and judge, with explicit quality/annotation limitations. We will not reproduce those paid generation experiments or present retrieval preference as end-to-end factual accuracy.

## Proposed bounded extension

A common practical response to document dilution is passage scoring. Keep the same frozen retriever; compare whole-document mean pooling with maximum score over fixed128-token windows including two special tokens, stride63contenttokens. Include 126-content-token stride windows (with a final end-anchored window) as a conventional comparison, not just the proposed overlapping treatment. Test all250 released foil pairs and all250 poison pairs. Identical queries are paired across cohorts. Neither gold tails, evidence sentences nor poison replacement annotations are supplied to ranking. No thresholds will be tuned.

The core question is whether passage scoring improves the foil preference while failing to solve poison evidence selection. It is a bounded inference experiment on a released synthetic stress benchmark, not novel training, a new retriever or proof of fact verification. Report both cohorts and per-source-title paired uncertainty; do not promote a positive foil result alone.

## Role and contact

The current personal page says Associate Professor on leave at UCLA and Senior Staff Research Scientist at Google. The application page asks prospective PhD applicants not to email before February after applying. Research preparation is permitted; no contact is authorized or sent, and advising availability is not assumed.

## Publication boundary

The released code tree and dataset card do not expose an explicit dataset license. Keep downloaded datasets, source text and notebooks private. Publish our own runner, hashes, aggregate/numeric derived outcomes and a review interface without redistributing full benchmark passages. Link the primary dataset for independent acquisition. Preserve model and paper attribution.
