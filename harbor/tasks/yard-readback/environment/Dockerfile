FROM node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203
WORKDIR /app
COPY yard-pics/kit3/ /app/yard-pics/kit3/
RUN printf '{}\n' > answer.json && chown node:node /app /app/answer.json
