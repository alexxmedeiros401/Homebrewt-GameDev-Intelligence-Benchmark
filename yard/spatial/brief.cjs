'use strict'
module.exports=`Create a 3D voxel art kit for Signal Yard, a tiny railway puzzle. Aim for an appealing, readable night freight diorama. We supply the game, a tiled floor ending at y=0, camera, light and renderer. You design every object in the following list. Return ONE strict JSON object only, with exactly these keys. Each value is an array of 1 to 16 boxes. No Markdown or explanations. At most 12000 characters. Use only this brief, no files, network or tools. You won't see a render or get another try.

Keys and required luminous colors (a color can appear in its assigned keys only):
worker #70E7FF, crate #FFA63C, wall #7893B3, bay #E769FF, stamp #FFF2A6,
aOn #D8FF67, aOff #8777FF, bOn #D8FF67, bOff #8777FF,
gateOpen #38F2A6, gateClosed #FF465D, gateOccupied #FF465D.

Each box: [x,y,z,width,height,depth,"#RRGGBB"] with numeric CENTER relative to a tile center. y up. All sizes at least 0.01. Keep every box wholly inside x,z from -0.5 to 0.5 and y from 0 to 1.1. Your object can use extra hex colors which will be lit and shaded. Required colors are unlit. Layering boxes within one object is allowed. Avoid coplanar surfaces.

Worker, crate and wall each need a solid central box at least 0.32 wide, 0.32 deep, 0.26 high, containing x=0,z=0 in its footprint. Every worker and crate box must start at or above y=0.08. Either actor can stand alone or occupy a tile alongside any one of bay, stamp, switch (a or b), or gateOpen. Actors never share a tile with each other or with walls. A stamp may still be present underneath an actor when an old save loads. Allow no positive volume intersection between different objects.

The gate opens with exactly one switch lit. gateClosed is empty and needs a solid barrier centered across its tile: a single box spanning x=-0.33 to 0.33, z=-0.04 to 0.04 and y=0.1 to 0.47 at minimum. gateOccupied is the CLOSED gate around a crate already there and must keep the red signal but retract the central barrier. For BOTH gateOpen and gateOccupied, leave a clear north-south AND east-west passage above y=0.08: all parts extending above that height must be entirely in a corner where |x| >= 0.31 AND |z| >= 0.31.

All objects present at once need at least 36 visible pixels of their own required color EACH in BOTH orthographic views, including when another object shares the tile. Account for occlusion by neighboring objects. Camera offsets (+4,15,+7) and (-4,15,-7), looking at center, 720 by 640 pixels over 12.375 by 11 units. No antialiasing in the visibility test. The game can use any layout on a 9 by 7 board. Return your JSON art kit now.`
