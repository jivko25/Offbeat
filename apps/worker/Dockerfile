FROM node:22-bookworm-slim

# GitHub "yt-dlp" is a Python script; slim image has no python → exit 127. Use pip.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates python3 python3-pip curl unzip \
  && curl -fsSL https://deno.land/install.sh | sh -s v2.3.3 \
  && ln -s /root/.deno/bin/deno /usr/local/bin/deno \
  && pip3 install --no-cache-dir --break-system-packages "yt-dlp[default]" \
  && pip3 install --no-cache-dir --break-system-packages --upgrade "yt-dlp[default]" \
  && deno --version \
  && yt-dlp --version \
  && ffmpeg -version | head -1 \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json tsconfig.docker.json ./
COPY src ./src

RUN npm install && npm run build:docker

ENV WORKER_HOST=0.0.0.0
ENV WORKER_PORT=3100
ENV ENABLE_FETCH=true
ENV WORKER_DATA_DIR=/data

EXPOSE 3100
CMD ["node", "dist/index.js"]