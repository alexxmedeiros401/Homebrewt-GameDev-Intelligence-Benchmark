FROM node:24.16.0-bookworm-slim@sha256:2c87ef9bd3c6a3bd4b472b4bec2ce9d16354b0c574f736c476489d09f560a203
RUN apt-get update && apt-get -y install --no-install-recommends chromium-headless-shell fonts-liberation && apt-get clean
USER node
ENV HOME=/tmp
WORKDIR /tmp
