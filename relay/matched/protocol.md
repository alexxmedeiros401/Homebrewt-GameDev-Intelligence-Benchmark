# Matched updates | Follow-up protocol

**Status.** This is a constructed stress test. We designed it after the main Relay Lab study and after reading all six submitted programs. The model outputs, checker and map choices are frozen before testing those programs on these levels. We make no claim of blind task creation or independent replication. We will not ask for new model outputs.

## The loophole

In the original sample each of 72 maps had at least one fence pair compatible with every wiring assigned to it. A map lookup could therefore get all layout decisions right while ignoring the controller. The end-to-end score also required exact source discovery and controller translation. Those requirements stand. They cannot prove that using the discovered rule was necessary for the layout itself.

## How we selected the cases

1. Use the three-visit script ABxyAxy, xAxyBxy, BxBxBxy. In the separate, post-collection analysis this script achieves the maximum of 544 distinct observation sequences over 576 possible arcade machines. Exactly 32 pairs have identical readings. Others are singletons. Take all 32 pairs. Another fixed script may distinguish some or all of these selected pairs. The 544 bound is for the complete source set.
2. For each pair find one level where the right solution depends on the rule. Generate candidate grids with the public Frostline generator. We explored multiple seed ranges, used a fast screening implementation, and matched distinct grids to pairs. The 32 selected seeds and their order are fixed in design.cjs. These are purpose-built examples. No incidence rate or random sampling claim applies. Selection used reference answers and no program scores on these grids.
3. Require a solvable old game, at least ten eligible old saves, two legal fences and at least one compatible update in each setting. Both settings have exactly the same level, starting inventory, fence slots and eligible saves. Use the existing placement contract. No extra requirement about what a zero-fence build would do.
4. Require EVERY safe placement for either rule to win fresh but strand an old save under the other rule. Check all 45 placements under both settings using both game implementations. They must agree on eligible saves, fresh wins and the exact identities of lost saves. The selected 32 maps have 1,543 distinct per-map old states and 407 directed safe choices. These quantities were known before the replays.

## How we will test

Replay the three unchanged learner and builder pairs from Relay Lab in order. The primary check requires a consistent observational policy that identifies all 576 wirings in at most three visits, plus the correct controller and a safe layout for each of the 64 matched situations. Publish all three answers, including failures. Run inside a local Harbor environment with a separate verifier. If Docker or packaging fails, report the infrastructure error and retry unchanged programs. No inference through Harbor. Include a reference, a no-op, an illegal policy, a wrong controller and an incorrect layout as controls.

As a diagnostic, hold the true controller fixed and exchange only the two submitted fence pairs within each matched level. Count fresh wins and updates that preserve all old saves. A correct implementation of the design forces every swapped placement from a successful pair to fail compatibility. The swapped outcomes are deliberate faults. They are **not** errors made by the model. A rule-blind editor that returns one fixed layout for each map can satisfy at most 32 of these 64 layout checks. This statement concerns layouts alone.

## Scope

These public examples test executable functions inside a supplied game kit. The original three learner and builder pairs are the experimental units. The matches test the grading method on additional state combinations. All cases and related derivatives are excluded from any future private task pool.
