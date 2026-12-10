# R2C Studio, hosted: the Studio server, Honda's pipeline, and the opencode engine.
# Built from a clean staging folder that deploy.sh makes, never from the working
# tree, so .env, runs, chats and local state never reach the image.
FROM python:3.12-slim-bookworm

ARG OPENCODE_VERSION=1.18.34
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PIP_DISABLE_PIP_VERSION_CHECK=1

RUN apt-get update \
 && apt-get install -y --no-install-recommends git ca-certificates nodejs npm tini procps \
 && npm install -g "opencode-ai@${OPENCODE_VERSION}" \
 && npm cache clean --force \
 && rm -rf /var/lib/apt/lists/*

RUN useradd --create-home --uid 1000 r2c
WORKDIR /app

COPY requirements.txt /tmp/pipeline-requirements.txt
COPY frontend/studio/requirements.txt /tmp/studio-requirements.txt
RUN pip install -r /tmp/pipeline-requirements.txt -r /tmp/studio-requirements.txt

COPY . /app
RUN cd /app/.opencode && npm ci --omit=dev && chown -R r2c:r2c /app

ENV R2C_STUDIO_MODE=hosted R2C_STUDIO_HOST=0.0.0.0 PORT=8080 DATA_DIR=/data
EXPOSE 8080
# Starts as root only to prepare the volume, then runs everything as r2c.
ENTRYPOINT ["/usr/bin/tini", "--", "/app/frontend/deploy/entrypoint.sh"]
