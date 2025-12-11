# Google Calendar OAuth Setup Guide

## Step 1: Create OAuth 2.0 Credentials in Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Calendar API**:
   - Navigate to "APIs & Services" > "Library"
   - Search for "Google Calendar API"
   - Click "Enable"

4. Go to "APIs & Services" > "Credentials"
5. Click "Create Credentials" > "OAuth client ID"
6. If prompted, configure the OAuth consent screen first:
   - Choose "External" (unless you have a Google Workspace)
   - Fill in app name, user support email, developer contact
   - Add scopes: `https://www.googleapis.com/auth/calendar.readonly`
   - Add test users if in testing mode

## Step 2: Configure OAuth Client

When creating the OAuth client ID:

### Application Type
Choose **"Web application"**

### Authorized JavaScript origins
For development:
```
http://localhost:3000
```

For production:
```
https://yourdomain.com
```

### Authorized redirect URIs

**For Development:**
```
http://localhost:3000/api/integrations/calendar/google/callback
```

**For Production:**
```
https://yourdomain.com/api/integrations/calendar/google/callback
```

**Important Notes:**
- The redirect URI must **exactly match** what's in your code
- Include the protocol (`http://` or `https://`)
- Include the full path including `/api/integrations/calendar/google/callback`
- No trailing slashes

## Step 3: Get Your Credentials

After creating the OAuth client:
1. Copy the **Client ID**
2. Copy the **Client Secret**
3. Add them to your `.env` file:

```env
GOOGLE_CLIENT_ID=your-client-id-here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret-here
GOOGLE_REDIRECT_URI=http://localhost:3000/api/integrations/calendar/google/callback
```

## Step 4: Update Your Code

The callback route needs to handle GET requests from Google. Let me update the route to handle both the OAuth redirect and the token exchange properly.

## Step 5: Test the Integration

1. Start your server: `npm run dev`
2. Make sure your frontend is running on `http://localhost:3000`
3. In your app, navigate to the integrations page
4. Click "Connect Google Calendar"
5. You'll be redirected to Google's consent screen
6. After authorizing, you'll be redirected back to your app

## Troubleshooting

### "redirect_uri_mismatch" Error
- Check that the redirect URI in Google Console **exactly matches** your `GOOGLE_REDIRECT_URI` in `.env`
- Make sure there are no trailing slashes or extra characters
- Verify the protocol (http vs https) matches

### "invalid_client" Error
- Verify your Client ID and Client Secret are correct
- Make sure they're in your `.env` file
- Restart your server after updating `.env`

### "access_denied" Error
- User may have denied permissions
- Check OAuth consent screen configuration
- Verify scopes are correctly requested

## Production Setup

For production:
1. Update redirect URI to your production domain
2. Update `CLIENT_URL` in `.env` to your production URL
3. Make sure your domain is verified in Google Cloud Console
4. Update OAuth consent screen with production information
5. Submit for verification if making app public

## Security Notes

- Never commit `.env` file to version control
- Use environment variables in production
- Rotate credentials if compromised
- Use HTTPS in production (required by Google)

