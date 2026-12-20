# Signal Yard • can a model use the cues?

The [3D study](../spatial/) found that every required object had at least 36 exposed pixels in all sampled views. Does a different run of a coding agent read those scenes correctly and give the player usable advice? Passing a visibility check does not by itself establish legibility.

## Selection before collecting responses

Use the earlier model-written release two. Select six positions from that test's frozen frame set. These are **purposefully selected stress cases** after inspecting the earlier geometry results. Each case has two objects on the same tile. Include the smallest exposed switch in kit 01, two gates closed around a crate with different outcomes, a stamp under each actor and a lit switch under the crate. Use the first frame matching each condition in [cases.cjs](cases.cjs). The three dead ends are reachable in normal play or after loading a save. They are not presented as regressions caused by migration. Exact states and every action are covered by the two earlier reference implementations. This follow-up uses their existing graph and additionally checks a canonical representation that ignores the names of switches. Include all cases even if every answer passes.

| ID | Depot | Shared cell | 3D view | Reference outcome |
|---|---:|---|---|---|
| A | 1 | Crate over an unlit switch | A | No route |
| B | 1 | Crate in a closed gate | A | Win |
| C | 2 | Crate in a closed gate | B | No route |
| D | 3 | Crate over an uncollected stamp | B | No route |
| E | 4 | Worker over an uncollected stamp | A | Win |
| F | 5 | Crate over a lit switch | B | Win |

Use the native board renderings without the outer web controls or extra markings. Capture in headless desktop Chrome 159.0.8154.108 with Playwright Core 1.65.1 at scale 1. Use the exact 576 × 448 Canvas game and 720 × 640 antialiased WebGL view. The pixel minima from the earlier non-antialiased ID pass describe the sampling criterion. They do not describe the exact number of color-matched pixels in these PNGs.

## Procedure

Publish the [prompts and order](brief.cjs), [cases](cases.cjs), [images](images/), [capture code](capture.cjs) and [scoring rules](grade.cjs) with a file lock before asking for answers. Each position is presented five ways. Use one exact text description, one 2D frame and three frames from the separate 3D kits. Compare within the same position and camera between 3D designs. The top-down presentation has a different projection and resolution. The exact text condition supplies the answer to the perception step to isolate the planning task.

Use GPT-6.3 Astra through Codex in ten requested fresh contexts. Each gets three positions in one format. There are six distinct game positions, ten responses and thirty item presentations. For each format the two blocks are ACE and BDF. Interleave formats and alternate block order where practical using the fixed schedule. Do not reveal expected outcomes or feedback. The participant may use twelve inline calculation commands per block and can inspect the three specific images in visual conditions, including pixel-level calculations. No outside files, network, edits, agents or previous answers. Record actual visible tool events and the unedited final text. Report protocol deviations and infrastructure interruptions. No retries after any response. A pre-answer service failure may be retried if disclosed. The participant gets no evaluation source in its prompt. The public grading materials, model family overlap with the designer and absence of a physical isolation boundary limit inference.

## Scores

1. Exact board reading requires all 63 terrain cells, including switch states and any visible stamp, plus both actor indices. Ignore switch names. When the stamp is held, its former floor looks and acts like ordinary floor.
2. The verdict must agree with reachability in the true state. A useful answer additionally requires a valid item and a working route on the true board for a win or a null route for a dead end. Blocked actions leave the state unchanged. The goal is absorbing. No shortest route requirement.
3. The primary outcome is both an exact reading and a useful answer. Score the items separately. Strip an optional outer Markdown fence. Keep the status of the overall JSON envelope separately, including missing keys. Do not award points to missing items. Report a secondary check of whether the submitted advice would work on the model's own board when that board is well formed. This is diagnostic and cannot recover credit.
4. Accept an alternate working route, reject deliberate map, position, answer and route faults, and verify all six gold cases. Record incorrect cells and actor indices for inspection. A decision can be correct by coincidence even when the map is wrong.

No images are hidden test items. No human performance, population accuracy, independence among the conditions, general 3D ranking or causal effect of pixel count can be inferred. This small comparison cannot be pooled with the earlier Frostline screenshot study.
