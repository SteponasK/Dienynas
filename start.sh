#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v npm >/dev/null || { echo "Node.js nerastas. Įdiek iš https://nodejs.org"; exit 1; }
command -v docker >/dev/null || { echo "Docker nerastas. Įdiek iš https://www.docker.com/products/docker-desktop/"; exit 1; }
docker compose up -d || exit 1
[ -d node_modules ] || npm install
npm run dev
