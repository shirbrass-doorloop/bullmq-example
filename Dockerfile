# Use Node.js 18 Alpine for smaller image size
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies (including dev dependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Remove dev dependencies after build
RUN npm prune --production

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S bullmq -u 1001

# Change ownership of the app directory
RUN chown -R bullmq:nodejs /app
USER bullmq

# Expose port (if needed for future web interface)
EXPOSE 3000

# Default command
CMD ["npm", "start"]
