FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/server.js server/auth.js ./
COPY client/dist /app/client/dist
RUN mkdir -p /data
EXPOSE 3000
CMD ["node", "server.js"]
