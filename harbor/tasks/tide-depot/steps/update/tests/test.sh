#!/bin/bash
set -eu
mkdir -p /logs/verifier
node /tests/verify.cjs update /app/update.json /logs/verifier
