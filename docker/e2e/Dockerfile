FROM docker:29-cli AS docker

# The tag must match the version of @playwright/test in package.json.
FROM mcr.microsoft.com/playwright:v1.65.2-noble

RUN apt-get update \
    && apt-get install --yes --no-install-recommends libnss3-tools \
    && rm -rf /var/lib/apt/lists/*

# The log test stops the backend and reads the logs of the stack.
COPY --from=docker /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker /usr/local/libexec/docker/cli-plugins/docker-compose /usr/local/libexec/docker/cli-plugins/docker-compose

ENV LOCAL_AUTHORITY=/usr/local/share/ca-certificates/local-stack.crt
ENV NODE_EXTRA_CA_CERTS=$LOCAL_AUTHORITY

COPY entrypoint.sh /entrypoint.sh

WORKDIR /work

ENTRYPOINT ["/entrypoint.sh"]
