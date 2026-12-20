FROM node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203
WORKDIR /app
COPY levels.json bench.cjs submit.cjs /app/
RUN printf '{}\n' > entry.json && chown node:node /app /app/entry.json
