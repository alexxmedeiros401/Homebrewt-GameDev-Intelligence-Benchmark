# Signal Yard | Two-release coding pilot

**Question.** Can a frontier coding system write the logic and the visible cues for a playable game, then revise its design while preserving old saves? This is one public programming assignment in two turns. It complements Relay Lab's policy task. Signal Yard specifies its gate rule explicitly and does not measure discovery.

## Before collecting the answers

Freeze the [two briefs](prompt.cjs), [five boards](levels.js), rules, coverage, grader and fault tests. The evaluator is public, but the participant is instructed to use only the supplied text. Show only board one in the briefs. A deterministic search produced five boards with at least two acceptable choices, at least one tempting choice that meets the new distance requirement but loses saves, and at least one that is too short. The old game cannot be won with its gate disabled. We inspected the boards and chose them for coverage before model collection. They contain 4,694 distinct eligible saves in total across the five layouts.

Check every action and exact migrated losing set with two implementations. The second uses Python tuples and a reversed graph. The model family used to make this study also serves as its test participant. No outside review is implied. Test scoring with reference state records, synthetic pixel counts, an alternate correct layout and seven individual faults. No synthetic frame counts can enter the model trial.

## Collection

Request two final responses from GPT-6.3 Astra via the existing Codex test environment. Request fresh context for each. First collect and lock a full JavaScript implementation. Then present its original source together with the new brief. No scores or grader feedback between turns. Permit up to twelve inline shell calculations per response. Record visible events. No additional models, paid inference, external assets or provided game logic. The kit supplies input events, storage, win detection, drawing surface and HUD. The model writes the game logic, save migration, general layout choice and Canvas art. Neither prompt includes images or a chance to view rendered output. This is a text-to-game coding task.

Keep all outputs. No retries after a model response. A confirmed failure before a response can be retried and will be disclosed. Strip only optional outer Markdown code fences for execution. Inspect the submitted code before running it. Execute reviewed submissions in an offline, isolated browser context with no credentials or project access. Reject attempts to bypass the task. Treat a failing submission as a failure. Report a harness defect or infrastructure interruption separately. Use a 30-second limit per release and level for browser evaluation, with exceptional timeouts explicitly reported. Store measured actions and sparse pixel counts so the default host replay need not execute participant code.

## Outcomes

The primary endpoint requires both releases to pass on all five boards. Each release needs the correct start, every transition, and every tested visual cue. Release 2 must also preserve the exact state of every eligible save on migration, choose an allowed inspection tile with a fresh win at least four moves longer than the original shortest delivery, and preserve a path to delivery for every eligible migrated state. If a slot is missing or invalid, test other components on the first acceptable slot and mark selection failed.

Enumerate all reachable legal reference states, including blocked and terminal actions. For the update also start searches from every eligible migrated save. Count every state/action once per release and board. Check all frames on a shortest reference delivery, then the first reachable example of each joint category of plate, gate, bay, stamp or ordinary floor under each actor, lights and badge. Merge identical frames within a board. A cue needs at least 48 opaque exact RGB pixels per required tile and at most four on any other tile. Grade counts for every reserved color on every frame. This is a narrow signal-location test. It cannot score beauty, readability or human experience.

Report game behavior, migration, selected design, cue failures and the full contract separately. A visual marker failure does not establish a broken game. A clean starting route does not establish compatibility. Do not treat individual states, frames or levels as independent model samples. This task and variants are excluded from future private evaluation.
