# Troubleshooting Guide

## Backend Server Not Running (ERR_CONNECTION_REFUSED)

### Problem
Getting `ERR_CONNECTION_REFUSED` when trying to login or make API calls.

### Solution

**1. Make sure the backend server is running:**

Open a terminal in the project root and run:
```bash
npm run dev
```

This starts both the backend (port 3001) and frontend (port 3000).

**OR start them separately:**

Terminal 1 (Backend):
```bash
npm run dev:server
```

Terminal 2 (Frontend):
```bash
npm run dev:client
```

**2. Check if the server started successfully:**

You should see:
```
🚀 MyAI AURA server running on port 3001
📊 Environment: development
```

**3. Verify the database is set up:**

Make sure you've:
- Created the PostgreSQL database
- Run migrations: `npm run db:migrate`
- Set `DATABASE_URL` in your `.env` file

**4. Check your `.env` file:**

Make sure you have at minimum:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/myai_aura?schema=public"
JWT_SECRET="your-secret-key"
PORT=3001
CLIENT_URL="http://localhost:3000"
```

**5. Check for port conflicts:**

If port 3001 is already in use:
- Change `PORT` in `.env` to a different port (e.g., `3002`)
- Update `VITE_API_URL` in `client/.env` (if you create one) or the frontend will use the default

## Common Issues

### Database Connection Error

**Error:** `Can't reach database server`

**Solution:**
1. Make sure PostgreSQL is running
2. Check your `DATABASE_URL` is correct
3. Verify database exists: `psql -l | grep myai_aura`

### Prisma Client Not Generated

**Error:** `@prisma/client did not initialize yet`

**Solution:**
```bash
npm run db:generate
```

### Migration Errors

**Error:** Migration failed

**Solution:**
```bash
# Reset and re-run migrations (WARNING: deletes data)
npx prisma migrate reset

# Or create a new migration
npm run db:migrate
```

### Frontend Can't Connect to Backend

**Error:** CORS errors or connection refused

**Solution:**
1. Make sure backend is running on port 3001
2. Check `CLIENT_URL` in backend `.env` matches frontend URL
3. Verify CORS is configured in `src/server.ts`

## Quick Health Check

Run these commands to verify everything is set up:

```bash
# 1. Check if database exists
psql -U postgres -c "\l" | grep myai_aura

# 2. Generate Prisma client
npm run db:generate

# 3. Check migrations
npx prisma migrate status

# 4. Start server and check for errors
npm run dev:server
```

## Still Having Issues?

1. Check the terminal output for error messages
2. Verify all environment variables are set
3. Make sure all dependencies are installed: `npm install`
4. Check that PostgreSQL is running
5. Review the error message - it usually tells you what's wrong

