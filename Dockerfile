FROM eclipse-temurin:21-jre-noble

ARG ECLAIR_VERSION=0.14.10
ARG ECLAIR_COMMIT=2f91c40
ARG ECLAIR_SHA256=f2234daa68876d93cefac557f868b867a0ae862e323e5f717db3acae1b0023b1
ARG ECLAIR_CLI_SHA256=001947a0e58683ebbf9542002fa9711960e5baa0e88d26068ef03be5394fb5e6

RUN apt-get update && \
    apt-get install -y --no-install-recommends bash ca-certificates curl jq unzip \
      wireguard-tools iptables iproute2 procps && \
    rm -rf /var/lib/apt/lists/*

# The JVM trusts its own cacerts, fixed when the JDK was built, not the system store.
RUN trust extract --overwrite --format=java-cacerts --filter=ca-anchors --purpose=server-auth \
      "$JAVA_HOME/lib/security/cacerts"

WORKDIR /app

# The release zip is a JVM distribution carrying linux-x86_64 and linux-aarch64
# natives for secp256k1, netty-epoll and jffi, so one artifact serves both arches.
RUN curl -fsSL -o eclair-node.zip \
      "https://github.com/ACINQ/eclair/releases/download/v${ECLAIR_VERSION}/eclair-node-${ECLAIR_VERSION}-${ECLAIR_COMMIT}-bin.zip" && \
    echo "${ECLAIR_SHA256}  eclair-node.zip" | sha256sum -c - && \
    unzip -q eclair-node.zip && \
    rm eclair-node.zip && \
    mv "eclair-node-${ECLAIR_VERSION}-${ECLAIR_COMMIT}" eclair-node && \
    chmod +x eclair-node/bin/eclair-node.sh

RUN curl -fsSL -o /usr/local/bin/eclair-cli \
      "https://raw.githubusercontent.com/ACINQ/eclair/v${ECLAIR_VERSION}/eclair-core/eclair-cli" && \
    echo "${ECLAIR_CLI_SHA256}  /usr/local/bin/eclair-cli" | sha256sum -c - && \
    chmod +x /usr/local/bin/eclair-cli
