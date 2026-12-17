# Watershed: 3D water cycle sandbox

## Run
Unzip, then double-click `index.html` (Chrome or Edge). No install or internet needed.
On a Windows laptop, to use the RTX GPU: Settings > System > Display > Graphics,
add your browser and choose High performance.

## What it models
Rain, downhill flow, soaking into soil, percolation to groundwater, seepage back
to the surface, evaporation, plant transpiration and cloud formation.

## Test (needs Node.js)
    node test/sim.test.js

## Files
- src/sim.js   the model (change the numbers at the top to experiment)
- src/main.js  3D drawing and controls
- vendor/      three.js r147 (MIT licence)

## Limits
- Units are arbitrary and not calibrated to any real place.
- One shared cloud store; no temperature, snow melt or air humidity field.
- Rates are chosen to look sensible, not taken from field measurements.
- The edges are walls, so no water leaves the map.
