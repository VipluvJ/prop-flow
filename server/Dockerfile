# Use Node.js 22
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy application source
COPY . .

# Application port
EXPOSE 5000

# Start the backend
CMD ["npm", "start"]