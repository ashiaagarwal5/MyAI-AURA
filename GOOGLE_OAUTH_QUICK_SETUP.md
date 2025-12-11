 [# Quick Google Calendar OAuth Setup

## What URIs to Enter in Google Cloud Console

When Google asks for **Authorized redirect URIs**, enter:

### For Development (Local):
```
http://localhost:3000/api/integrations/calendar/google/callback
```

### For Production:
```
https://yourdomain.com/api/integrations/calendar/google/callback
```

## Step-by-Step Setup

### 1. In Google Cloud Console:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select or create a project
3. Enable **Google Calendar API**:
   - APIs & Services → Library
   - Search "Google Calendar API" → Enable

4. Create OAuth Credentials:
   - APIs & Services → Credentials
   - Create Credentials → OAuth client ID
   - Application type: **Web application**
   - Name: "MyAI AURA Calendar" (or any name)

5. **Authorized JavaScript origins** (add these):
   ```
   http://localhost:3000
   ```

6. **Authorized redirect URIs** (add this):
   ```
   http://localhost:3000/api/integrations/calendar/google/callback
   ```

7. Click **Create**
8. Copy the **Client ID** and **Client Secret**

### 2. In Your `.env` File:

Add these lines:
```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_REDIRECT_URI=http://localhost:3000/api/integrations/calendar/google/callback
CLIENT_URL=http://localhost:3000
```

### 3. Restart Your Server:

After updating `.env`, restart:
```bash
npm run dev
```

## Important Notes

- ✅ The redirect URI must **exactly match** (including http/https, port, and path)
- ✅ No trailing slashes
- ✅ For production, use `https://` not `http://`
- ✅ Make sure your server is running on port 3000 (or update accordingly)

## Testing

1. Start your app: `npm run dev`
2. Navigate to your integrations/settings page
3. Click "Connect Google Calendar"
4. You should be redirected to Google's consent screen
5. After authorizing, you'll be redirected back

## Common Issues

**"redirect_uri_mismatch"**
- Check the URI matches exactly (case-sensitive, no extra spaces)
- Make sure you saved the credentials in Google Console
- Restart your server after updating `.env`

**"invalid_client"**
- Verify Client ID and Secret are correct
- Check they're in your `.env` file
- Make sure there are no extra spaces or quotes

That's it! The redirect URI is: `http://localhost:3000/api/integrations/calendar/google/callback`

