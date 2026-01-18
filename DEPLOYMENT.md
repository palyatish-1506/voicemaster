# VoiceMaster Backend Deployment Guide

## 🚀 Quick Deploy Options

### 1. **Local Development with Docker**
```bash
# Build and run with Docker Compose
docker-compose up --build

# Or run in detached mode
docker-compose up -d
```

### 2. **MongoDB Atlas Setup**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a free cluster
3. Get your connection string
4. Update your `.env` file:
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/voicemaster
```

### 3. **Deploy to Railway**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### 4. **Deploy to Render**
- Push to GitHub
- Connect your repo to Render
- Set environment variables
- Auto-deploy on push

### 5. **Deploy to Vercel**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

## 📋 Environment Variables

Required environment variables:
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT secret key
- `NODE_ENV` - Environment (development/production)

## 🐳 Docker Commands

```bash
# Build image
docker build -t voicemaster-backend .

# Run container
docker run -p 5000:5000 voicemaster-backend

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

## 🔧 Development Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test
```

## 📊 API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `POST /api/convert` - Save conversion
- `POST /api/quiz` - Save quiz results
- `GET /api/user/:id/stats` - Get user stats

## 🌐 Real-time Features

The app uses Socket.io for real-time updates:
- Live conversion notifications
- Real-time quiz updates
- User activity tracking

## 🔒 Security Features

- Rate limiting (100 requests per 15 minutes)
- Helmet.js for security headers
- CORS protection
- Input validation
- JWT authentication (ready to implement)

## 📈 Monitoring

- Morgan logging
- MongoDB connection monitoring
- Socket.io connection tracking
- Error handling and logging
