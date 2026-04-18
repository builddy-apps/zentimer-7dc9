FROM node:18-alpine

WORKDIR /app

# Install build tools for native modules (better-sqlite3)
RUN apk add --no-cache python3 make g++

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install --production

# Copy application source
COPY . .

# Expose default port (Railway sets PORT env variable)
EXPOSE 3000

# Start the server
CMD ["node", "backend/server.js"]