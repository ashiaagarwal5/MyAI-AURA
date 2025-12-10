# Quick Start Guide

Get MyAI AURA up and running in minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ installed and running
- npm or yarn

## Step-by-Step Setup

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### 2. Set Up Database

Create a PostgreSQL database:

```bash
# Using psql
createdb myai_aura

# Or using SQL
psql -U postgres
CREATE DATABASE myai_aura;
```

### 3. Configure Environment

Create a `.env` file in the root directory:

```bash
# Create .env file manually (see below for contents)
# Or if env.example exists:
cp env.example .env
```

Create a `.env` file (copy from `env.example` if it exists, or create manually) and set at minimum:
- `DATABASE_URL` - Your PostgreSQL connection string (e.g., `postgresql://user:password@localhost:5432/myai_aura`)
- `JWT_SECRET` - A random secret string for JWT tokens (generate with: `openssl rand -base64 32`)

Example `.env` file contents:
```
DATABASE_URL="postgresql://user:password@localhost:5432/myai_aura?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV=development
CLIENT_URL="http://localhost:3000"
```

### 4. Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Run migrations to create tables
npm run db:migrate
```

### 5. Start the Application

```bash
# Start both backend and frontend
npm run dev
```

This will start:
- Backend API on http://localhost:3001
- Frontend app on http://localhost:3000

### 6. Create Your First Account

1. Open http://localhost:3000 in your browser
2. Click "Sign up" to create an account
3. Log in with your credentials

### 7. Start Using MyAI AURA

- **Dashboard**: View your daily plan and readiness score
- **Tasks**: Add and manage your tasks
- **Health**: Log health metrics manually (or connect a health service)
- **Care Plan**: Set up post-operative care if needed
- **Settings**: Configure your preferences

## Troubleshooting

### Database Connection Issues

- Ensure PostgreSQL is running: `pg_isready`
- Check your `DATABASE_URL` in `.env`
- Verify database exists: `psql -l | grep myai_aura`

### Port Already in Use

- Backend default: 3001 - change in `.env` as `PORT=3001`
- Frontend default: 3000 - change in `client/vite.config.ts`

### Prisma Issues

```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View database in Prisma Studio
npm run db:studio
```

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize the scheduling engine rules
- Connect health data sources (requires API keys)

## Development Tips

- Use Prisma Studio to view/edit database: `npm run db:studio`
- Check backend logs in terminal
- Frontend hot-reloads on changes
- Backend auto-restarts with `tsx watch`

## Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review the API documentation in the code
- Check Prisma schema in `prisma/schema.prisma`

Happy planning! 🚀

