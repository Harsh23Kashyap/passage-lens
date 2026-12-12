# Prospective passage-window diagnostic

Before any checkpoint forward pass, freeze all250 released foil pairs and250 matched poison pairs at dataset revision368a695c5593f5ee7fdd741706caad8dcf4696ac. No gold tail/evidence/poison-replacement fields are input to ranking. Title groups are used only for uncertainty after scoring.

Pinned Contriever-MSMARCOabe8c1493371369031bcb1e02acb754cf4e162fa, CPU float32,8threads,eval mode,attention-masked mean pooling including special tokens,unnormalized dot product,as model card. Query maximum512tokens. Three arms: whole documentfirst510contenttokens+specials; nonoverlap126contenttokens(stride126); overlap126contenttokens(stride63). Both passage arms append final end-anchored window when regular strides leave a tail. Short docs one window. Passage score=max window dot; document2 strictly above document1 is success,ties failures. Deduplicate exact token sequences for cost,keep all query pairs in evaluation.

Primary: overlap−whole accuracy percentage points on foil. Secondary mandatory: same difference on poison; nonoverlap conventional comparator in both; fixes/losses/ties; token and unique-forward accounting. Report source-title cluster percentile bootstrap95%CI10000replicates,seed20261212. Also query-cluster sensitivity because250rows include223distinctqueries. No threshold or window tuning after outcomes. No LLM RAG run and no factual verification claim. A gain on foil with poison failure remains a limited result. No paper-table exact reproduction claim: independently implemented scorer and CPU stack may differ.

Independent check recomputes score maxima,strict preferences,all summaries,alignment and identities without importing runner/analyzer. Fresh inference should use a different destination and compare all recorded numeric scores with absolute tolerance1e-6. Preserve first failures and deviations. Existing output refuses overwrite. No optional stopping from outcomes; all500rows required for completion.

Data remains private; public derived numeric rows are source-hashed and reproducible with upstream acquisition. Application must expose both cohorts,allthreearms,cost and limitations together.
