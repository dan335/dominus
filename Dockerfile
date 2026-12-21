# Meteor 3.6.4 runs on Node 26.15.1 (meteor node --version)
FROM node:26.15.1-bookworm
LABEL maintainer="Daniel Phillips (http://danp.us)"

# timezone
RUN echo "Etc/UTC" > /etc/timezone && \
    ln -sf /usr/share/zoneinfo/Etc/UTC /etc/localtime

# install packages
# imagemagick for image resizing
RUN apt-get -y update && apt-get install -y \
    curl \
    git \
    nano \
    wget \
    imagemagick && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/* && \
    mkdir -p /opt/app

ENV DOMINUS_TEST=false HTTP_FORWARDED_COUNT=1 PORT=80 TERM=xterm

ADD .build/dominus.tar.gz /opt/app/

WORKDIR /opt/app/bundle/programs/server
RUN npm install

WORKDIR /opt/app/bundle/programs/server/npm
RUN npm rebuild

# resvg and sharp (the map baker) ship their binaries as optional packages, one
# per platform, and the bundle only has the ones for the machine that built it.
# Add Linux's, at the versions the bundled packages ask for.
RUN npm install --no-save --no-package-lock --prefix /tmp/linux-binaries $(node -p " \
      const r = require('./node_modules/@resvg/resvg-js/package.json').optionalDependencies; \
      const s = require('./node_modules/sharp/package.json').optionalDependencies; \
      ['@resvg/resvg-js-linux-x64-gnu@' + r['@resvg/resvg-js-linux-x64-gnu'], \
       '@img/sharp-linux-x64@' + s['@img/sharp-linux-x64'], \
       '@img/sharp-libvips-linux-x64@' + s['@img/sharp-libvips-linux-x64']].join(' ')") && \
    cp -r /tmp/linux-binaries/node_modules/@resvg /tmp/linux-binaries/node_modules/@img node_modules/ && \
    rm -rf /tmp/linux-binaries && \
    node -e "require('@resvg/resvg-js'); require('sharp')"

WORKDIR /opt/app/bundle
EXPOSE 80

CMD ["node", "main.js"]
