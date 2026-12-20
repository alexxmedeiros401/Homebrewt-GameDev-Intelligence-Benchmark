#!/bin/sh
set -eu
cd /app
cp /solution/review.cjs /solution/ice.js ./
node submit.cjs
