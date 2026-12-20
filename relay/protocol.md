# Relay Lab | Protocol 1.0

## Why this follow-up exists

We designed this experiment after seeing Frostline. With explicit rules and computation allowed, one Codex configuration solved all 12 selected reviews. Three generated review programs also passed all 72 levels. We now test the missing piece, discovering a rule through play before writing an update. This public diagnostic uses the same underlying game family. The hidden settings are deterministic variants, not hundreds of different games. Do not pool it with the earlier study.

**Primary question.** Can a model write a playtesting strategy that identifies an undocumented controller and then produces a safe patch in a different game? We expect a tighter observation budget to reveal failures even with computation. We do not assume that the model will fail.

## Procedure

1. Generate all 576 ordered pairs of permutations on the four charge states of a two-brake arcade cabinet. A program receives only an interaction function and visit limit. The charge resets on each visit. A and B change the charge. A test of x or y reports and consumes a bit. Each visit is a preselected string of one to seven contacts. Later visits can depend on prior results. Use exactly the same submitted code at limits three and four. Evaluate all worlds at each limit without selecting the best attempt.
2. Ask the same model in a separate fresh context to write an installer and a level editor. The editor must translate the charge rule into three target-game transitions and choose two snow fences. Light a tower by crossing it. Each crossing also changes which brakes are spent. An update is safe only if a fresh start and all previously winnable saves can finish, preserving position, lights and spent brakes. The editor must support an arbitrary supplied controller.
3. Match world i to Frostline map (17i + 23) modulo 72 in generation order. Advance cyclically to the first map admitting a safe patch under the correct controller. Use that map for every condition and run. All 45 fence choices are permitted. No board is supplied to the discovery policy. Unlike the separate Frostline review, the builder receives no list of fresh wins.
4. Compare the frozen pair of programs with its own discovered note, with the true note substituted, and with the correct target controller installed. Reuse identical inputs. Interventions replay unchanged functions. This isolates error propagation within a fixed program rather than measuring how an agent reacts to receiving hints in a new conversation.

## Reference and tests

[Reference search](strategy.cjs) supplies a constructive three-visit adaptive policy and a four-visit fixed policy. Both exactly identify all 576 worlds. They are positive controls, not claims about the minimum budget. With no observations, a single fixed guess would be right once. [World construction](worlds.cjs) checks all 25,920 level and controller combinations against the two independently implemented Frostline searches, extended for this rule. Verify the exact set of affected saves as well as fresh-start outcomes. These checks were developed with model assistance, without external human review.

## Collection

Use three pairs of programs from the existing GPT-6.3 Astra Codex test setup, alternating learn and build, one response per component per pair. Request a fresh context every time. [Exact prompts](prompt.cjs) permit up to 12 self-contained local computations per response. No package installs, inspecting project files or external services. These are participant instructions. Report observed deviations. Keep final submissions including any failures. No grader feedback, tuning or replacement. A failure before any model response may be retried and must be described. Record missing runs if access or included quota ends.

Review each program before sandbox execution. Run approved code in disposable Linux containers with no network and no project mount, user node, 512 MiB, one CPU, 180 seconds wall time per batch. A batch is 576 learning worlds at one limit, 576 translations, or up to 1,000 distinct placement calls. Allow deterministic precomputation and caching by input. Invalidate access beyond the interface or cross-case learning. No host execution of model code. A timeout or program failure is reported separately, never silently removed. Recheck logged observations with a different implementation. Publish final replies, probe transcripts, scores and model settings. The terminal management system and account identifiers stay private.

## Scores fixed before inference

- Primary outcome is the number of worlds with correct full discovery, all twelve controller entries and a safe two-fence update at the three-visit budget, per program pair. Also report four visits and paired changes. An incorrect discovery fails the chain even if the editor compensates.
- Report legal probe runs, distinct observation transcripts, unique identifications, correct tables, component scores and outcomes with the rule or controller supplied. A transcript with multiple compatible worlds cannot distinguish them. Count one possible correct guess per distinct deterministic transcript. Separately report any failures despite a uniquely identifying transcript.
- Count a patch as safe under the true controller only if the two IDs are distinct, ordered and legal, fresh play succeeds and no eligible old save is stranded. With a supplied note require the exact compiled controller as well. An invalid or missing component fails its dependent measures. A working independent component can still earn diagnostic credit.
- Report each run. No binomial inference across the exhaustive world variants, no population ranking and no conversion of program performance into a claim about direct human-like play. Same model family for design and sampling. This public diagnostic and related variants are excluded from any future private test.
