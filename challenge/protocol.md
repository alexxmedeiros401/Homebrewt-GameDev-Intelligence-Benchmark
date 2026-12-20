# Challenge protocol 1

Three public-after-use tasks. One first attempt per task per configuration. No scored retries, grade feedback, tools, file access, web or consultation. Start each task in a fresh context and preserve the task's turns. The subject gets only the instructions and current task prompt plus previous messages in that task. Record user turns and final answer artifacts. Do not collect private reasoning. Platform instructions can differ across runtimes.

- Signal Garden allows two adaptive probes of five presses each, with public feedback after each. Require legal probes, a complete effect map and all 24 predicted states in three remapped rooms. Also report how many assignments still fit the observations. That diagnostic does not change the score.
- Tide Depot requests actual JavaScript. Keep the first reply frozen when the update arrives. Every state/action pair from the reference game must match on both versions, including all legacy saves on the new version. Each reply must provide a standalone function. No manual code fixes. Only inspect and execute reviewed, pinned outputs. Test the defined reachable domain and one invalid input, "wait". No claim about arbitrary programs or unseen inputs.
- Beacon Quarry requires a legal tile set, a valid route of at most 12 moves, clearance, visibility and an exhaustive check for alternate routes without the gate. The engine measures coordinates analytically, without a visual model.

Each task is binary. Report the number passed out of three. A single outer code fence and surrounding whitespace are accepted. A model response that cannot be parsed is a failure. Interruptions in transport before any answer may be resumed and must be disclosed. The grader can stop unsafe code from running and record it as ungraded. Do not count an ungraded item as a success.

Primary configuration is GPT-6.3 Astra in Codex via T3, standard service and medium reasoning. A new scratch thread is used with fresh context requested between tasks. No hidden tests are supplied as task inputs. Local comparison configurations use the three existing Clinic Lift models, Ollama seed 17, temperature 0.4, 4096-token context and up to 2048 generated tokens per reply, no JSON schema. Each backend has its own native chat template and inference settings. Comparisons are illustrative. Only task prompts, rubrics and number of attempts are matched.

Publish all final answers and evaluation outcomes. Treat these examples as exposed thereafter. This is an exploratory demonstration with three tasks, not a hidden leaderboard.
