Upgrade your cargo game in /app. Retain all rules from /app/launch.md except for the changes below. The original release is already scored. Read /app/step.cjs, implement the upgrade there and run `node engine.cjs build update` to produce /app/update.json. Only this table will be graded.

- Accept every reachable launch save as well as every reachable updated state. Add high and anchor after the original four fields. Missing values default to high=false and anchor=0 before processing the first action, even in terminal states.
- tide toggles high on any nonterminal tile. At high tide nobody may enter tile 3. A player already there can leave normally.
- save updates anchor to the current nonterminal tile unless that tile is flooded. The only wet tile is tile 3 at high tide.
- fall goes to anchor. If anchor is 3 and high is true, fall sends the courier to 2 and retains the stored anchor of 3. Keep the score, gate, inventory, tide and stored anchor.
- At tile 4, normalize the fields and ignore every control. Keep all fields and their original types.

Try `node engine.cjs play update right take right use right save tide fall tide fall`. A return to low tide should make the stored tile 3 usable again.
