FROM node:20-alpine

WORKDIR /app

# Copy dependency configuration
COPY package.json /app/

# Install dependencies
RUN npm install

# Copy source assets
COPY . /app/

# Expose Vite dev server port
EXPOSE 3000

# Run developer server
CMD ["npm", "run", "dev"]
