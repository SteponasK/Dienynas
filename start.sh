#!/usr/bin/env bash
cd "$(dirname "$0")"
command -v docker >/dev/null || { echo "Docker nerastas. Įdiek iš https://www.docker.com/products/docker-desktop/"; exit 1; }
docker compose up --build
