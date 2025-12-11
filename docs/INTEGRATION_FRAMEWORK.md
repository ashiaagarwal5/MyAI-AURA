# Integration Framework Documentation

## Overview

MyAI AURA now includes a comprehensive integration framework for connecting with various calendar apps, health tracking services, and medical record systems. The framework supports OAuth flows, webhook handlers, and data normalization.

## Calendar Integrations

### Supported Services

1. **Google Calendar**
   - OAuth 2.0 authentication
   - Read-only access to events
   - Multiple calendar support
   - Automatic token refresh

2. **Microsoft Outlook**
   - Microsoft Graph API integration
   - OAuth 2.0 authentication
   - Calendar view access
   - Multiple calendar support

3. **Apple Calendar**
   - CalDAV protocol support (placeholder)
   - Requires CalDAV server credentials
   - Note: Full implementation requires CalDAV client library

4. **Canvas LMS**
   - API token authentication
   - Calendar events and assignments
   - Course integration

### API Endpoints

- `GET /api/integrations/calendar/{provider}/auth-url` - Get OAuth URL
- `POST /api/integrations/calendar/{provider}/callback` - Handle OAuth callback
- `POST /api/integrations/calendar/{provider}/sync` - Sync calendar events

## Health Integrations

### Supported Services

1. **Apple Health & Fitness**
   - HealthKit export parsing (XML)
   - Manual data entry support
   - Sleep, HRV, heart rate, steps, activity

2. **Samsung Health**
   - OAuth 2.0 authentication
   - Sleep, heart rate, steps, activity data
   - Stress metrics

3. **Oura Ring**
   - OAuth 2.0 authentication
   - Sleep, activity, readiness scores
   - HRV and heart rate data

4. **Period Tracking**
   - Support for Clue, Flo, Natural Cycles
   - Cycle-aware scheduling
   - Energy and mood considerations

### API Endpoints

- `GET /api/integrations/health/{provider}/auth-url` - Get OAuth URL
- `POST /api/integrations/health/{provider}/callback` - Handle OAuth callback
- `POST /api/integrations/health/{provider}/sync` - Sync health data

## Medical Records

### Supported Types

- Blood test results
- Procedures
- Imaging results
- Lab results
- Prescriptions
- Other medical documents

### Features

- File upload and storage
- OCR/AI data extraction (placeholder for implementation)
- Blood test result parsing
- Procedure record tracking
- Integration with scheduling recommendations

### API Endpoints

- `POST /api/integrations/medical-records/upload` - Upload medical record
- `GET /api/integrations/medical-records` - Get user's medical records

## Webhooks

### Health Data Webhooks

Webhook endpoint for real-time health data updates:

```
POST /api/webhooks/health/{provider}
Headers:
  x-webhook-secret: {WEBHOOK_SECRET}
Body:
  {
    "userId": "user_id",
    "data": { ... health data ... }
  }
```

### Calendar Webhooks

Webhook endpoint for calendar event updates:

```
POST /api/webhooks/calendar/{provider}
Headers:
  Authorization: Bearer {token}
Body:
  {
    "events": [ ... calendar events ... ]
  }
```

## Data Normalization

All health data from different sources is normalized into a canonical format:

```typescript
{
  timestamp: Date;
  sleepDurationMin?: number;
  sleepEfficiency?: number;
  hrvMs?: number;
  restingHrBpm?: number;
  averageHrBpm?: number;
  steps?: number;
  activityMinutes?: number;
  stressLevel?: number;
  calories?: number;
  macros?: { protein, carbs, fats };
  source: string;
}
```

## Setup Instructions

### Environment Variables

Add to your `.env` file:

```env
# Google Calendar
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# Outlook
OUTLOOK_CLIENT_ID=your-client-id
OUTLOOK_CLIENT_SECRET=your-client-secret
OUTLOOK_REDIRECT_URI=http://localhost:3000/api/auth/outlook/callback

# Oura
OURA_CLIENT_ID=your-client-id
OURA_CLIENT_SECRET=your-client-secret
OURA_REDIRECT_URI=http://localhost:3000/api/auth/oura/callback

# Samsung Health
SAMSUNG_HEALTH_CLIENT_ID=your-client-id
SAMSUNG_HEALTH_CLIENT_SECRET=your-client-secret
SAMSUNG_HEALTH_REDIRECT_URI=http://localhost:3000/api/auth/samsung/callback

# Webhooks
WEBHOOK_SECRET=your-webhook-secret
```

### OAuth Setup

1. Register your application with each provider
2. Get client ID and secret
3. Set redirect URIs
4. Add credentials to `.env`
5. Users can connect via the integrations page

## Usage Examples

### Connecting Google Calendar

```typescript
// 1. Get auth URL
GET /api/integrations/calendar/google/auth-url

// 2. User authorizes in browser
// 3. Handle callback
POST /api/integrations/calendar/google/callback
{ "code": "authorization_code" }

// 4. Sync events
POST /api/integrations/calendar/google/sync
```

### Syncing Oura Data

```typescript
// 1. Connect Oura
POST /api/integrations/health/oura/callback
{ "code": "authorization_code" }

// 2. Sync data
POST /api/integrations/health/oura/sync
// Returns: { sleepData: [...], activityData: [...] }
```

## Future Enhancements

- Real-time webhook processing
- Automatic periodic syncing
- Data deduplication
- Conflict resolution
- Batch processing for large datasets
- Advanced OCR for medical records
- Integration with more providers

