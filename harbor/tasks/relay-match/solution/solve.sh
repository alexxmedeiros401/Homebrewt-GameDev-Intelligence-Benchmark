#!/bin/sh
set -eu
cd /app
cp /solution/bench.cjs /solution/polar.js /solution/player.cjs /solution/strategy.cjs ./
timeout 180s node submit.cjs
