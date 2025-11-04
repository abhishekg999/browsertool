FROM python:3.12-alpine

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    NODE_ENV=production

RUN apk add --no-cache \
    nodejs npm \
    git curl bash build-base libffi-dev openssl-dev

RUN npm install -g --omit=dev yarn pnpm

RUN pip install --no-cache-dir \
    requests httpx aiohttp websockets \
    numpy pandas \
    pyyaml tqdm rich \
    fastapi uvicorn flask \
    tenacity typing_extensions

RUN apk del build-base

RUN addgroup -g 1000 executor && \
    adduser -D -u 1000 -G executor -h /home/executor executor && \
    chown -R executor:executor /home/executor

USER executor
WORKDIR /home/executor
CMD ["sleep", "infinity"]
