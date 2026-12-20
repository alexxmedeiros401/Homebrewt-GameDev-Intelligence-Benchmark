#!/bin/bash
set -eu
cd /app
cp /solution/step.cjs ./step.cjs
node engine.cjs build update
