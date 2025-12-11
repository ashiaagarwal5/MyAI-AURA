# How to Start the Application

## The Problem

You're getting `ERR_CONNECTION_REFUSED` because the **backend server isn't running**.

MyAI AURA needs **TWO servers** running:
1. **Backend** (port 3001) - API server
2. **Frontend** (port 3000) - React app

## Solution: Start Both Servers

### Option 1: Start Both at Once (Recommended)

In the project root directory, run:
```bash
npm run dev
```

This starts both servers simultaneously.

### Option 2: Start Separately (Two Terminals)

**Terminal 1 - Backend:**
```bash
npm run dev:server
```
You should see:
```
🚀 MyAI AURA server running on port 3001
📊 Environment: development
```

**Terminal 2 - Frontend:**
```bash
npm run dev:client
```
You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:3000/
```

## How It Works

- **Frontend** runs on `http://localhost:3000`
- **Backend** runs on `http://localhost:3001`
- The frontend **proxies** API requests to the backend
- When you make a request to `/api/auth/login`, Vite forwards it to `http://localhost:3001/api/auth/login`

## Your Current Situation

You have a token stored, which means you successfully registered/logged in before. But now:
- The backend server stopped (or was never started)
- The frontend can't connect to it
- You need to restart the backend

## Quick Fix

1. **Open a terminal in the project root**
2. **Run:** `npm run dev:server`
3. **Wait for:** "🚀 MyAI AURA server running on port 3001"
4. **Then try logging in again**

## Verify Backend is Running

Visit in your browser:
```
http://localhost:3001/health
```

You should see:
```json
{"status":"ok","timestamp":"..."}
```

If you get "connection refused", the backend isn't running.

## Common Issues

### Port 3001 Already in Use
If you get an error about port 3001 being in use:
1. Find what's using it: `netstat -ano | findstr :3001` (Windows)
2. Kill that process, or
3. Change `PORT=3002` in `.env` and update frontend API URL

### Database Connection Error
If backend starts but shows database errors:
1. Make sure PostgreSQL is running
2. Check `DATABASE_URL` in `.env`
3. Run migrations: `npm run db:migrate`

## After Starting Backend

Once the backend is running:
1. Your existing token should work
2. You can log in/register
3. All API calls should work

Try it now - start the backend server and then try logging in!

