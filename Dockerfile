FROM node:22.22.0

RUN apt-get update && apt-get install -y \
  curl \
  tmux \
  locales \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/* \
  && localedef -i ja_JP -c -f UTF-8 -A /usr/share/locale/locale.alias ja_JP.UTF-8

ENV LANG=ja_JP.UTF-8
ENV TZ=Asia/Tokyo

WORKDIR /app

COPY package.json yarn.lock ./

RUN yarn install --frozen-lockfile

COPY . .

RUN DATABASE_URL="postgresql://postgres:postgres@localhost:5432/z_shop" yarn prisma generate

CMD ["sh", "-c", "yarn prisma migrate deploy && node index.js"]