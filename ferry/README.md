# Night Ferry

[Play the recorded experiment](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/ferry/) · [Protocol](protocol.md) · [Results](results.csv) · [All 27 final replies](turns/)

**GPT-6.3 Astra passed the entire task in 3/3 variants.** The model discovered the five-light cycle, predicted both new rooms and successfully transferred its rule to a new freight mission in each variant. All nine builds passed the two release checks. The cases reuse one geometry puzzle. They are not independent tasks.

## What changed between conditions?

Each discovery run had two experiments of up to 12 presses each. A hit consumes the current pair, so knowing the hidden order is only part of the problem. The model must also track when the register clears. Every recorded probe history left just one compatible cycle.

- A received the discovered cycle and implemented the controller.
- B received the correct cycle and implemented the controller.
- C received the working controller.

Each builder designed platforms under staff access, cargo clearance and shortcut constraints, then submitted a second release that had to survive closing an entire row in a storm. Release one stayed frozen. Assistance order rotated. All three A rules were correct, so A and B received identical information. These runs measured no benefit from assistance. They cannot establish that supplying the correct rule helps a struggling model.

## Try to break it

1. Select the first variant, A, the update, cargo and storm. Use **Replay crossing** to reproduce a legal delivery calculated from the submitted program.
2. Disable the ferry. Cargo can no longer cross. Switch to staff and the low walkway restores a walking path.
3. Try the original release in storm conditions. This optional stress check is outside its original grade.

The kit supplies movement, rendering, save controls and input replay. The model submits an executable six-row transition program and a constrained platform layout. The playthrough is computed by the verifier. The model received text only. No free-form 3D asset authoring or pixel-based model score is claimed.

## Verification and provenance

Run `node ferry/verify.cjs` at the repository root. It validates the task files, all prompts and chronological replies, score tables and browser page. A second implementation checks all 8,008 six-platform selections under six travel conditions. Of those selections, 25 satisfy calm conditions and two satisfy both weather modes. The test suite also compares 1,875 four-key reference traces. The verifier checks every controller state and input against the respective reference table.

The [fingerprints](frozen.sha256) were recorded locally before sampling and first uploaded with these results. They provide file integrity, not independent proof of timing. GPT-6.3 Astra ran in Codex via T3 Code, medium reasoning requested, default service, fresh context requested for each discovery and build. No tool use by the participant was observed. The same model family helped author the test. Include independent designers and harder unseen families before using this as a comparison benchmark. This example has been exposed and is excluded from future holdouts.
