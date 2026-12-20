# Does the release decision survive the screenshot?

This follow-up uses an existing public game and an existing model configuration. The question is whether a model can reconstruct the actual game board from pixels, then clear an update for players with older saves. A good analysis of a misread board can still be a bad release decision. The new evidence is model input in the form of rendered images, and a comparison with the true level manifest under the same computation allowance.

## Freeze before collection

The source pool is the 60 Frostline levels outside the original 12-level paired review. Earlier submitted automated programs have processed all 72 maps, so none are considered secret. For each size 6, 7 and 8 select two fresh-winning patches that lose saves, then two that preserve them, with one patch per distinct level. Rank candidates deterministically by SHA-256 of picture/level-id/patch-id. Mix the four by that rank and assign letters in size order. See [sampling code](cases.cjs). There are 12 maps and 12 distinct updates, exactly six unsafe by construction. Every fresh start can win. We saw the case labels and sample renders before running the model.

Use unannotated 896 × 768 release 2 starting frames at device scale 1, with the same geometry, lighting and camera as the [public game](../). The three contrasts are a raw level versus the same image of that level at each of three grid sizes, grouped in batches of three levels. Two graph implementations must agree on the exact set of eligible and stranded saves. Store the prompts, screenshots, sampling and evaluation code hashes before collection.

## Collection

Test one GPT-6.3 Astra configuration in the existing Codex setup. One text block contains three level manifests. One image block instead names the corresponding three local PNGs and provides a legend. Use groups AGK, BHI, CFJ, DEL. Alternate which condition goes first, beginning with images. Request a fresh provider context for each block. No previous answers or grader feedback. The text prompt prohibits file reads. The image prompt asks the model to view each supplied PNG and permits reading those pixels programmatically. Both allow twelve inline shell calculations per block. No external data, other files or web. Record visible event types and answer text. Model settings and requests for fresh context are practical controls. We do not control the provider or guarantee perfect isolation.

Eight requested responses, each with three items. No replacement after an answer. Keep all technical interruptions. Only a verified infrastructure failure before an answer can be retried. An unavailable image input is an infrastructure issue. Flag observed tool deviations, report the raw findings and withhold a clean comparison for the affected block. Report cost in observed events and wall time where available. This is an exploratory pairwise check. One observation per map and setting cannot establish a population difference or identify a mechanism.

## Outcomes

The primary outcome is correct release decision per map. Ship means a fresh win with zero lost eligible saves. Hold means at least one lost save. Report false clearances and false alarms separately. The secondary full pass requires the correct grid, edge set, exact eligible and lost counts, decision and a valid fresh win with no blocked or post-terminal inputs. Accept either orientation and ordering of the two undirected fences and either physical brake as X. Accept any winning path. Strip an optional outer Markdown code fence. A malformed batch or ambiguous case labels miss all three. A missing decision scores as incorrect and is tallied separately from affirmative clearances or alarms.

For diagnosis, check whether the decision and counts are consistent with the participant's own reconstructed layout when that layout admits both original and revised wins. This does not rescue a failure on the actual board. Analyze the pairings in both directions and report ceiling effects. All maps, prompts, images, answers and related variants remain excluded from private evaluation. No new unique model or independent human grader is involved.
