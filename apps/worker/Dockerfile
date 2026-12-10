FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates curl \
  && curl -fsSL https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
    -o /usr/local/bin/yt-dlp \
  && chmod a+rx /usr/local/bin/yt-dlp \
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