# -------- STAGE 1: Build du binaire --------
FROM rust:1.89-bookworm AS builder

# Install build dependencies
RUN apt-get update && apt-get install -y \
    cmake \
    g++ \
    gcc \
    libssl-dev \
    libz-dev \
    make \
    pkg-config \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency files first for better layer caching
COPY ./scraper/Cargo.toml ./scraper/Cargo.lock ./
RUN cargo fetch

# Copy source and schemas
COPY ./scraper/src ./src
COPY ./schemas ./schemas

# Build with optimizations for smaller binary
RUN cargo build --release --bin scraper && \
    strip /app/target/release/scraper

# -------- STAGE 2: Runtime optimisé --------
FROM debian:bookworm-slim

# Install runtime dependencies in a single layer
RUN apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        chromium \
        chromium-driver \
        curl \
        fonts-liberation \
        libasound2 \
        libatk-bridge2.0-0 \
        libatk1.0-0 \
        libc6 \
        libgcc-s1 \
        libgtk-3-0 \
        libnss3 \
        libssl3 \
        libx11-6 \
        libxcomposite1 \
        libxdamage1 \
        libxext6 \
        libxrandr2 \
        libxrender1 \
        zlib1g \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# Create non-root user for security
RUN useradd -m -u 1000 scraper && \
    mkdir -p /app/schemas && \
    chown -R scraper:scraper /app

WORKDIR /app

# Copy binary and schemas
COPY --from=builder /app/target/release/scraper .
COPY --from=builder /app/schemas ./schemas

# Set Chromium path for headless-chrome
ENV CHROME_BIN=/usr/bin/chromium
ENV CHROME_PATH=/usr/bin/chromium

# Switch to non-root user
USER scraper

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:9090/health || exit 1

CMD ["./scraper"]
