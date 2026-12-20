# What the player can see

[Try the detector](https://alexxmedeiros401.github.io/Homebrewt-GameDev-Intelligence-Benchmark/frostline/optics/). Hide a fence, look at the new frame, and check the collision count. Then disable collisions. The two faults should fail different checks.

This is a post-collection check of the supplied 3D renderer. The first [recorded review program](../records/program-1.json) chose the two fences on each level. We built the camera, art and instrumentation. No visual score was added to the earlier model trials.

## What ran

Chrome 159.0.8154.108 on Windows at device scale factor 1, using WebGL 2. The [saved measurements](trials.json) cover 72 initial states twice, at 640 × 480 and 320 × 320. Both batches passed and each caught six injected faults on map 8-193. The small viewport is a browser check. No physical phone was tested.

- **Visual presence.** At each expected fence and brake location, render with and without the object. Near C, switch between its idle and lit appearance. A pixel changes when at least one RGB channel changes by 32 or more on a scale of 255. Read a square with radius 0.71 projected tiles around each expected point. Require at least six changed pixels and at least 0.8% of a projected square tile. The camera, lighting and shadows are fixed.
- **Geometry.** Measure transformed mesh vertices. Each barrier must be centered within 0.02 tiles of its intended edge in both ground-plane coordinates. Its long axis must run along the edge, span more than 0.88 and at most 1.01 tiles, and have transverse thickness under 0.18 tiles.
- **Movement.** Probe the first crossing of every directed open-neighbor edge, including the two blocked boundaries, from a synthetic state at each endpoint. Check agreement with the declared fences. This gave 8,086 probes per size. These include positions that ordinary play might never reach. Full saved-game reachability is tested separately.
- **Faults.** Hide one fence, rotate one, shift one, remove the appearance of a ready brake, freeze a light, or turn off both fence collisions. The detector tests visible signal, alignment and movement separately.

Run <code>node frostline/optics/audit.cjs</code> from the repository root to validate the stored observations, score logic, submitted layout IDs and independent count of edges. To obtain fresh pixel measurements open the web page in Chrome and choose **Test all 72 levels**. For both recorded dimensions use the browser console at device scale factor 1.

~~~js
const large = await testAll(640,480)
const small = await testAll(320,320)
console.table([...large,...small].filter(r => r.pass !== (r.fault === 'ok')))
~~~

The expected discrepancy list is empty. Pixel counts can vary by GPU. The threshold is an engineering check, not a calibrated measure of legibility. A confusing cue may pass. So may a differently colored object at the same location. These tests cover one fixed camera, the initial state and a controlled light change. Independent human assessment and dynamic camera coverage remain open.
