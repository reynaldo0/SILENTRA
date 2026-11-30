# syntax=docker/dockerfile:1.7

# ==============================================================================
# Stage 1: Builder — install Python dependencies into an isolated virtualenv
# ==============================================================================
FROM python:3.12-slim AS builder

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /build

RUN python -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"

COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# ==============================================================================
# Stage 2: Runtime — minimal, non-root production image on port 8011
# ==============================================================================
FROM python:3.12-slim AS runtime

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/opt/venv/bin:$PATH" \
    PORT=8011 \
    UVICORN_WORKERS=2 \
    SKIP_STARTUP_INIT=true \
    ENCRYPTED_STORAGE_DIR=/app/encrypted_storage

WORKDIR /app

# Create dedicated non-root user & group
RUN groupadd --gid 10001 silentra \
    && useradd --uid 10001 --gid silentra --shell /usr/sbin/nologin --create-home silentra

# Copy virtualenv from builder stage
COPY --from=builder /opt/venv /opt/venv

# Copy application code & entrypoint
COPY app ./app
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

# Normalize line endings (safe for Windows git checkouts), set permissions & storage dirs
RUN sed -i 's/\r$//' /app/docker-entrypoint.sh \
    && chmod +x /app/docker-entrypoint.sh \
    && mkdir -p /app/encrypted_storage /app/data \
    && chown -R silentra:silentra /app

USER silentra

EXPOSE 8011

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
    CMD python -c "import os, urllib.request; port = os.getenv('PORT', '8011'); urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=4)" || exit 1

ENTRYPOINT ["/app/docker-entrypoint.sh"]
