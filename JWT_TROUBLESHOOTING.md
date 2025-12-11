# JWT Token Troubleshooting Guide

## Common Issues and Solutions

### 1. "JWT_SECRET not configured" Error

**Problem:** The server can't find the JWT secret.

**Solution:**
1. Check your `.env` file exists in the project root
2. Make sure it contains:
   ```env
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   ```
3. **Important:** The secret should be a long, random string (at least 32 characters)
4. Restart your server after updating `.env`

**Generate a secure secret:**
```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

### 2. "Invalid or expired token" Error

**Possible causes:**

#### Token Expired
- Tokens expire after the time set in `JWT_EXPIRES_IN` (default: 7 days)
- **Solution:** Log in again to get a new token

#### Token Not Being Sent
- Check browser console for the Authorization header
- **Solution:** Make sure the frontend is sending the token:
  ```javascript
  headers: {
    'Authorization': `Bearer ${token}`
  }
  ```

#### Wrong JWT_SECRET
- If you changed `JWT_SECRET` after tokens were issued, old tokens won't work
- **Solution:** Users need to log in again after secret change

### 3. "Token verification failed" Error

**Check:**
1. Is the token being sent in the Authorization header?
2. Is the format correct? Should be: `Bearer <token>`
3. Is the JWT_SECRET the same on the server?

### 4. Debug Your JWT Setup

Use the debug endpoints (development only):

**Check JWT Configuration:**
```bash
GET http://localhost:3001/api/debug/jwt-config
```

**Test Token Generation:**
```bash
POST http://localhost:3001/api/debug/test-token
Body: { "userId": "test-user-id" }
```

**Verify a Token:**
```bash
POST http://localhost:3001/api/debug/verify-token
Body: { "token": "your-token-here" }
```

### 5. Frontend Token Issues

**Check if token is stored:**
```javascript
// In browser console:
localStorage.getItem('token')
```

**Check if token is sent with requests:**
- Open browser DevTools → Network tab
- Make an API request
- Check the Request Headers for `Authorization: Bearer ...`

**Clear and re-login:**
```javascript
// In browser console:
localStorage.removeItem('token')
localStorage.removeItem('user')
// Then log in again
```

## Step-by-Step Fix

### Step 1: Verify JWT_SECRET is Set

1. Open your `.env` file
2. Make sure you have:
   ```env
   JWT_SECRET=your-secret-here-at-least-32-characters-long
   JWT_EXPIRES_IN=7d
   ```
3. If not set, add it and restart the server

### Step 2: Check Server Logs

When you try to login, check the server terminal for errors:
- Look for "JWT_SECRET not configured" errors
- Check for any other error messages

### Step 3: Test Token Generation

1. Start your server: `npm run dev:server`
2. Try to register/login
3. Check the response - you should get a `token` field
4. Copy that token

### Step 4: Verify Token

Use the debug endpoint:
```bash
curl -X POST http://localhost:3001/api/debug/verify-token \
  -H "Content-Type: application/json" \
  -d '{"token":"your-token-here"}'
```

### Step 5: Check Frontend

1. Open browser DevTools (F12)
2. Go to Application/Storage → Local Storage
3. Check if `token` is stored
4. Go to Network tab
5. Make a request to a protected endpoint
6. Check if `Authorization: Bearer <token>` is in the request headers

## Quick Fix Checklist

- [ ] `.env` file exists in project root
- [ ] `JWT_SECRET` is set in `.env`
- [ ] `JWT_SECRET` is at least 32 characters
- [ ] Server restarted after updating `.env`
- [ ] Token is being stored in localStorage
- [ ] Token is being sent in Authorization header
- [ ] Token format is: `Bearer <token>` (with space)
- [ ] Token hasn't expired (check `JWT_EXPIRES_IN`)

## Still Not Working?

1. **Clear everything and start fresh:**
   ```bash
   # Clear localStorage in browser
   localStorage.clear()
   
   # Restart server
   npm run dev:server
   
   # Try registering a new account
   ```

2. **Check server console** for detailed error messages

3. **Use debug endpoints** to verify JWT configuration

4. **Verify database** - make sure users table exists and migrations ran

## Example .env File

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/myai_aura?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-at-least-32-characters-long-change-this-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV=development
CLIENT_URL="http://localhost:3000"
```

## Security Note

⚠️ **Never commit your `.env` file to version control!**

The `JWT_SECRET` should be:
- Long (at least 32 characters)
- Random (use a generator)
- Unique per environment
- Kept secret

