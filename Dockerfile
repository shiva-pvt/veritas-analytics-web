FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
ENV PORT=4200
EXPOSE 4200
CMD ["node", "src/index.js"]
