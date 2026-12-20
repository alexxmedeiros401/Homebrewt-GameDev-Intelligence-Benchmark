# Dock repair · exploratory follow-up

We saw perfect performance on Night Ferry before designing this follow-up. We therefore tested a different failure mode, a game update that still works on a new installation but strands a returning player. This test is reported separately from every earlier score. It must not be pooled with the first three or described as confirmatory replication.

We fixed three levels in advance using a seeded search for solvable fresh starts, unsolvable returning saves and exactly one single-wall repair. The [selection script](generator.cjs) takes the first qualifying layout of each size within three bands of optimal returning-route length. The cases are hand-targeted in difficulty and not a representative sample. The task author uses the same model family as the subject.

Run the three sizes in increasing order. One GPT-6.3 Astra attempt each through T3 Codex at medium reasoning with a fresh context per case. Supply only the prompt, no external tools, retries, hints, or grader feedback. Report every response, including malformed ones. This measures text-only planning and verification under limited tooling. A coding agent with a simulator could do better.

Score the repair independently from the claimed playthroughs. A valid edit must remove one interior wall and leave both starts solvable by exhaustive state search. For a strict pass, replay the two submitted control strings on that edited map. Both must be legal and end on delivery. Shortest paths are diagnostic only. Accept an enclosing code fence. Invalid responses fail. No drawing or pixel quality enters the score.

Run `node check.cjs --controls` to reconstruct the three positive controls and check invalid cases. Run `node check.cjs` to verify the saved submissions. The pre-run hash list pins the grader, problem statements, generator and these instructions.
