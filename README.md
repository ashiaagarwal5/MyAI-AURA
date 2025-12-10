# MyAI AURA

**Adaptive User-Centric Resource Assistant with Health Integration & Post-Operative Care Support**

A comprehensive health-integrated daily planning assistant that synthesizes user tasks, health metrics, wearable data, behavioral patterns, and post-operative care plans to produce a personalized, adaptive daily schedule.

## Features

### Core Functionality
- **Daily Productivity Optimization** - Intelligent task scheduling based on your readiness and availability
- **Wellness & Physiological Awareness** - Integration with health data (sleep, HRV, stress, activity, nutrition)
- **Post-Operative Recovery Support** - Protocol-based recovery tracking and symptom logging (non-diagnostic)

### Key Capabilities
- Health data integration (Apple Health, Google Fit, Oura Ring, Fitbit)
- Calendar integration (Google Calendar, Outlook)
- Personalized daily scheduling with readiness scoring
- Adaptive learning based on user feedback
- Post-operative care plan management
- Symptom logging with risk-based escalation rules
- Real-time recommendations and insights

## Tech Stack

### Backend
- **Node.js** with **TypeScript**
- **Express.js** - RESTful API
- **Prisma** - ORM and database management
- **PostgreSQL** - Database
- **JWT** - Authentication

### Frontend
- **React** with **TypeScript**
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **date-fns** - Date utilities
- **Lucide React** - Icons

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL 14+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd myai-aura
   ```

2. **Install dependencies**
   ```bash
   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd client
   npm install
   cd ..
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   ```bash
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/myai_aura?schema=public"
   
   # JWT Secret (generate a secure random string)
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_EXPIRES_IN="7d"
   
   # Server
   PORT=3001
   NODE_ENV=development
   
   # Frontend
   CLIENT_URL="http://localhost:3000"
   ```
   
   **Required**: `DATABASE_URL` and `JWT_SECRET` must be set.
   
   You can also copy from `env.example` if it exists:
   ```bash
   cp env.example .env
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   ```

5. **Start the development servers**
   ```bash
   # Start both backend and frontend
   npm run dev
   
   # Or start them separately:
   # Backend: npm run dev:server (runs on http://localhost:3001)
   # Frontend: npm run dev:client (runs on http://localhost:3000)
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

## Project Structure

```
myai-aura/
├── src/                    # Backend source code
│   ├── routes/            # API route handlers
│   ├── services/          # Business logic
│   │   ├── schedulingEngine.ts
│   │   ├── personalization.ts
│   │   └── healthNormalization.ts
│   ├── middleware/        # Express middleware
│   └── server.ts          # Main server file
├── client/                # Frontend React app
│   ├── src/
│   │   ├── pages/        # Page components
│   │   ├── components/   # Reusable components
│   │   └── contexts/    # React contexts
│   └── public/
├── prisma/               # Database schema and migrations
│   └── schema.prisma
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile

### Tasks
- `GET /api/tasks` - Get user tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `PATCH /api/tasks/:id/complete` - Mark task as complete
- `DELETE /api/tasks/:id` - Delete task

### Health
- `GET /api/health/snapshots` - Get health snapshots
- `POST /api/health/snapshots` - Create health snapshot
- `GET /api/health/latest` - Get latest health data

### Schedule
- `GET /api/schedule/daily` - Get daily plan
- `GET /api/schedule/daily/saved` - Get saved daily plan

### Care Plan
- `GET /api/care-plan` - Get active care plan
- `POST /api/care-plan` - Create care plan
- `POST /api/care-plan/symptoms` - Log symptom
- `GET /api/care-plan/symptoms` - Get symptom logs
- `PATCH /api/care-plan/tasks/:id/complete` - Complete care plan task

### Calendar
- `GET /api/calendar/connections` - Get calendar connections
- `POST /api/calendar/connections` - Connect calendar
- `POST /api/calendar/sync` - Sync calendar events

### Feedback
- `POST /api/feedback` - Submit feedback
- `GET /api/feedback` - Get feedback history

## Database Schema

The application uses Prisma ORM with PostgreSQL. Key models include:
- `User` - User profiles and preferences
- `HealthSnapshot` - Health metrics data
- `Task` - User tasks and activities
- `CarePlan` - Post-operative care plans
- `CarePlanTask` - Care plan tasks
- `SymptomLog` - Symptom and pain logs (PHI)
- `DailyPlan` - Generated daily schedules
- `CalendarConnection` - Calendar integrations
- `HealthConnection` - Health data integrations
- `Feedback` - User feedback for learning

## Development

### Running Tests
```bash
# TODO: Add test commands when tests are implemented
```

### Database Management
```bash
# Open Prisma Studio (database GUI)
npm run db:studio

# Create a new migration
npm run db:migrate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Building for Production
```bash
# Build both backend and frontend
npm run build

# Start production server
npm start
```

## Security & Compliance

- **Authentication**: JWT-based authentication
- **Password Hashing**: bcrypt
- **Data Validation**: Zod schema validation
- **PHI Protection**: Separate handling for Protected Health Information
- **Encryption**: Environment variables for sensitive data (production should use KMS)

### Important Notes
- This is an MVP implementation
- Production deployment requires:
  - HIPAA compliance measures
  - Encryption at rest for PHI
  - Secure key management
  - Audit logging
  - BAA agreements with cloud providers

## Roadmap

### Phase 1 (MVP) - Current
- ✅ Core scheduling engine
- ✅ Health data integration (manual entry)
- ✅ Task management
- ✅ Basic personalization
- ✅ Post-operative care module
- ✅ Web dashboard

### Phase 2 (Planned)
- Calendar API integration (Google Calendar, Outlook)
- Health API integration (Apple Health, Google Fit, Oura)
- Enhanced personalization with behavioral modeling
- Clinician sharing features
- Advanced risk rules engine

### Phase 3 (Future)
- Reinforcement learning for optimization
- Smart device integrations
- Predictive recovery trends
- Mobile apps (iOS/Android)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or contributions, please open an issue on the repository.

---

**Disclaimer**: This application is for wellness and productivity purposes only. It is not a medical device and does not provide medical diagnosis or treatment. Post-operative care features are protocol-based and non-diagnostic. Always consult with healthcare professionals for medical advice.

