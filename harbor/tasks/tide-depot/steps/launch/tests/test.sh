#!/bin/bash
set -eu
mkdir -p /logs/verifier
node /tests/verify.cjs launch /app/launch.json /logs/verifier
