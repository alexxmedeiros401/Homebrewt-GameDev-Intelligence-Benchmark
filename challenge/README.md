# Three game-development tasks

[Interactive results and all replies](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/challenge/) · [CSV](results.csv) · [Full scores including failed inputs](scores.json) · [Protocol](protocol.md)

**December 20, 2026.** One attempt per model per task. The original [Clinic Lift](../README.md#clinic-lift) example uses a different protocol. None of its scores enter these results.

| Configuration and exact replies | Garden map | Exact rooms | Depot v1 | Depot v2 | Legacy subset of v2 | Quarry | Total |
|---|---|---:|---:|---:|---:|---|---:|
| [GPT-6.3 Astra](records/astra.json) | Correct | 3/3 | 88/88 | 696/696 | 88/88 | Pass | 3/3 |
| [Mannix Llama 3.1 8B](records/llama.json) | Correct | 0/3 | 59/88 | 263/696 | 0/88 | Invalid | 0/3 |
| [Phi-4 Mini](records/phi.json) | Incorrect | 0/3 | 24/88 | 51/696 | 21/88 | Invalid | 0/3 |
| [Qwen2.5-Coder 7B](records/qwen.json) | Incorrect | 0/3 | 83/88 | 528/696 | 0/88 | Invalid | 0/3 |

## What did the tests reveal?

**Signal Garden.** The model chose two short sequences, observed the lamp after each press, and submitted the switch map and three predictions. For every configuration, only one of the 24 possible maps fit both observations. The Llama variant found it, yet missed all three complete traces after the keys were remapped. Astra identified the map and correctly predicted all 24 states. A task passes only with legal probes, a complete correct map and three exact traces.

**Tide Depot.** The model wrote an executable JavaScript state transition, then received a change request for tide, checkpoints and old saves. The original answer was kept. The verifier checks eight actions on all 11 original states. It repeats those 88 checks as legacy save imports and checks another 76 × 8 transitions from the updated game. Both releases must pass in full. Qwen passed 83 of 88 initial checks, yet let the courier walk through a closed gate. For example, press right three times from the start. The reference stops at 2. Qwen reaches 3. Inspect the first counterexample for every failing release in [scores.json](scores.json).

**Beacon Quarry.** Place four platforms from 15 choices, keep cargo clear of an overhead beam, preserve a line of sight, and submit a route through a powered gate. The verifier tries all reachable positions with and without that gate. Two platform sets allow a valid solution among 1,365 four-tile choices. Astra chose a, k, l and j. Its ten-move solution is S → R → a → k → P → T → G → l → U → j → E. No route survives removing G. The three local entries failed the input contract before geometry could be evaluated. Two supplied comma-separated tile strings and one supplied an array. These failures do not measure their geometry accuracy.

## How to audit the run

1. Compare [the original hash commitment](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/blob/75c5a127cbb25475d1b78dca20de9a79f1fb0946/challenge/frozen.sha256) to [the task prompts](tasks.json), [engine](engine.cjs), [controls](controls.cjs) and [protocol](protocol.md). Those SHA-256 values were pushed before sampling. Only fingerprints were published at that stage.
2. From the repository root, run `node challenge/verify.cjs` with Node.js 22 or newer. No network, model, account or dependency installation is needed. The command validates file hashes, reconstructs the prompts and feedback, reruns the tests, and checks the CSV, detailed scores and report against the saved replies.
3. Inspect the exact prompt and final answer for every turn in [records](records). A single enclosing code fence and surrounding whitespace are stripped for scoring. No answers were repaired. The hashes protect this replay from accidental changes. They do not independently authenticate provider identity or timestamps.

The code verifier executes only the eight reviewed and pinned model functions in this distribution. Do not use Node's VM as a sandbox for new, untrusted code. If you collect more samples, review and isolate them separately. The optional `node challenge/local.cjs new-traces` command only collects replies from the three matching, already-installed Ollama models. It does not score or install anything. Run `node challenge/verify.cjs --write` to rebuild the published report from the reviewed records.

## Collection and limitations

- The Codex run used one new T3 Code scratch thread with a fresh context requested between tasks. The run metadata reported **gpt-6.3-astra** for each of six turns, with medium reasoning requested and default service. We checked the six prompt and answer pairs against the thread. No model tool actions appeared in its activity record. No prior solutions or grader were sent. A fresh context is a procedural isolation measure, not a claim of a hardened sandbox.
- The three local configurations used separate Ollama conversations per task, seed 17, temperature 0.4 and no schema constraints. The Mannix variant is a community modification. It is not the standard Meta checkpoint. Each record includes the exact model identifier and available runtime settings. Native chat templates, context limits and reasoning budgets differ. All models saw text. Rendering is explanatory only.
- The same model family helped design the tasks and was tested in a separate context. No independent author, blinded replication or held-out benchmark distribution was involved. One attempt on three compact puzzles cannot support a population ranking, a frontier-wide failure claim or a conclusion about full 3D production. The code check covers a finite transition domain. The geometry check is analytical, not a real-time physics simulation.
- The examples were private during sampling and are now public. Exclude them from later private evaluations. The next pilot should add independently authored tasks, repeat attempts, vary output formats and measure playability inside a real engine.
