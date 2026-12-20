# Relay Lab

[**Try the experiment**](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/) · [Protocol before inference](https://github.com/alexxmedeiros401/Homebrewt-GameDev-Intelligence-Benchmark/commit/0f204c23ad848f79889d23fff5d9af74c95c70cf) · [Six submitted programs](records/) · [Original results](scores.csv) · [Matched follow-up](matched/)

**Can we build a game where using feedback gives a provable advantage?** Two arcade machines can produce exactly the same readings for an optimal fixed script. Change the next move in response to earlier observations and a program can tell them apart. We then test whether the discovered rule changes what a developer must build.

[![Two machines that return identical readings on three fixed visits](proof.png)](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/relay/)

## What was sampled

GPT-6.3 Astra in Codex wrote three learning programs and three builders. We paired them in collection order, without retries or score feedback. Each function came from a separate response. The six replies are the model sample. The game settings are exhaustive inputs to these programs.

The learner gets a new visit with two switches on. Contacts A and B each apply an unknown permutation of four states. Contact x or y reads and clears a switch. A visit specifies up to seven contacts in advance. Later visits may depend on previous answers. The learner submits both transition tables. There are 24 × 24 = 576 possible wirings.

The builder translates a note into three tower operations in a different game. The target stores spent brakes in reversed order. Crossing a tower triggers its operation even on repeat visits. The builder then selects two fences from ten slots, preserving every winnable old save and making the new release solvable. Homebrewt supplies both simulators, the renderer and the graders.

## First experiment

| Pair | Three visits, discovery | Supplied rule, controller | Installed controller, layout | Full chain, three visits | Full chain, four visits |
|---|---:|---:|---:|---:|---:|
| 1 | 576 | 576 | 576 | 576 | 576 |
| 2 | 576 | 576 | 576 | 576 | 576 |
| 3 | 576 | 576 | 576 | 576 | 576 |

Every column is out of 576 settings. Every attempt succeeded. No gain was possible with more visits. Replacing correct intermediate outputs with the truth leaves identical inputs. The interventions cannot diagnose error propagation when no errors occur.

The 576 settings used 72 base maps. For each setting two movement implementations agreed on all 45 edits. In total 5,329 of 25,920 edits passed. A follow-up audit found that **all 72 maps allowed a single fence pair for every wiring assigned to that map**. A map-only lookup could therefore pass layout selection. We preserved the result and built the [matched test](matched/) specifically to close this loophole.

## What feedback buys in this game

This is a **post-collection calculation**. It was not the registered primary endpoint.

| Visits per setting | Strategy | Maximum or observed distinct transcripts |
|---|---|---:|
| 3 | Best fixed sequence, exhaustive search | 544 / 576 |
| 3 | Each of the three submitted adaptive programs | 576 / 576 |
| 4 | A known fixed sequence | 576 / 576 |

A transcript groups together settings producing the same observations. A deterministic guess can be correct for at most one member of each group. An optimal three-visit example is **ABxyAxy**, **xAxyBxy**, **BxBxBxy**. It yields 512 singletons and 32 indistinguishable pairs. A four-visit example is **AxyAxy**, **xAxy**, **BxyBxy**, **xBxy**. The limit holds for exactly this simulator, the seven-contact cap and visits chosen before feedback. The 32 tied pairs are specific to the first script.

### Why the fixed bound is checkable

1. Enumerate all 21,844 nonempty words of length one through seven. A word partitions the 576 settings by reported bits. Normalize the class labels in first-seen order. This leaves 3,245 different partitions. Changing the names of the outputs cannot change which settings are distinguished.
2. One word produces at most 16 classes. Two fixed words therefore give at most 256. Repeating a visit cannot improve a result, and rearranging fixed visits preserves the number of classes. Examine unordered triples of different partitions.
3. [First calculation](ceiling.cjs) propagates the two switch bits through all words. When two visits have a class of size m, a third with d outcomes can turn it into at most min(m,d) classes. Sum that bound to skip triples that cannot improve the current best. Count the remaining distinct transcripts exactly, stopping when the remaining rows cannot improve the record.
4. [Second calculation](check-ceiling.cjs) starts from the actual 544 witness. It uses the original simulator and a different bound. For a triple to beat 544, each pair must produce at least 35 outcomes, since the remaining word gives at most 16. Multiply each pair count by the third word's actual class count to prune further. The remaining 33,116,844 triples each produced at least 32 repeated observations. [A separate search](fixed.cjs) checks impossibility of perfect fixed identification.

All implementations were developed within this project. No external proof review is implied. The full search is stronger than replaying only the sequences the submitted programs used. That narrower analysis is preserved in [summary.json](summary.json). The best observed fixed scripts for the three policies separately achieved 504, 488 and 464.

## Reproduce in a clean checkout

With Node.js 22 or newer, run from the repository root.

~~~sh
node relay/strategy.cjs
node relay/verify.cjs
node relay/ceiling.cjs
node relay/check-ceiling.cjs
node relay/matched/verify.cjs
~~~

The first two verify the positive controls, locked files, program digests, observed histories, deterministic branching, scores and movement calculations. The next two reproduce the upper bound. The last regrades the five local Harbor entries from the matched study. No credentials, model calls or execution of submitted code are needed.

For a separate execution of the six original reviewed programs use a disposable copy, Docker and Python 3. Move the existing relay/batches directory aside in that copy. Run <code>python relay/runner.py 1 2 3</code> from the root, then rerun the verifier. Existing files are reused to avoid overwriting the measurements. The runner uses a pinned Node image, no network, read-only filesystem, no project mount, non-root user, one CPU, 512 MiB and 180 seconds per batch. The first image pull can require network access. Inspect submitted code before executing it. The [Harbor task](../harbor/tasks/relay-match/) separately accepts data-only submissions.

## Limits

We tested the ability to **write a policy**, with a fully stated hypothesis class. No human-like live play or visual inference is claimed. The model was asked to use fresh contexts and at most twelve shell calls. The learners made 0, 6 and 4 observed calls. None of the builders made an observed call. Collection relied on instructions, followed by isolated code execution. The design and program submissions involve the same model family. These public diagnostics reached ceiling. They provide no private validation, independent replication or frontier ranking. Public material and close derivatives must stay out of any private evaluation.
