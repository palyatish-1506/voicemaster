FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Create .env file if it doesn't exist
RUN if [ ! -f .env ]; then echo "PORT=5000\nMONGODB_URI=mongodb://mongo:27017/voicemaster\nJWT_SECRET=your_jwt_secret_key_here\nNODE_ENV=production" > .env; fi

# Expose port
EXPOSE 5000

# Start the application
CMD ["npm", "start"]
