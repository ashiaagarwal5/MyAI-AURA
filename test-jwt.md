# JWT Token Testing Steps

Your JWT configuration is correct! Now let's test the actual token flow.

## Step 1: Test Token Generation

Try logging in or registering. After successful login, you should get a token in the response.

**Or test directly:**
```bash
POST http://localhost:3001/api/debug/test-token
Body: { "userId": "test-123" }
```

This will generate a test token.

## Step 2: Verify the Token Works

Copy the token from Step 1 and verify it:

```bash
POST http://localhost:3001/api/debug/verify-token
Body: { "token": "paste-your-token-here" }
```

## Step 3: Check What Error You're Getting

When you say "JWT token is not working", what exactly happens?

1. **Can't log in?** - Check if login endpoint returns a token
2. **Token rejected on API calls?** - Check the error message
3. **"Invalid token" error?** - Token might be malformed
4. **"Token expired" error?** - Token expired (unlikely if just created)

## Step 4: Check Frontend Token Handling

Open browser DevTools (F12) and check:

1. **Application/Storage → Local Storage:**
   - Is there a `token` key?
   - What does the token value look like?

2. **Network Tab:**
   - Make an API request
   - Check Request Headers
   - Is there an `Authorization` header?
   - Does it look like: `Bearer eyJhbGc...`?

## Common Issues:

### Issue 1: Token Not Being Sent
**Symptom:** 401 "Authentication required"
**Fix:** Check if frontend is adding Authorization header

### Issue 2: Token Format Wrong
**Symptom:** 401 "Invalid token"
**Fix:** Make sure it's `Bearer <token>` with a space

### Issue 3: Token Expired
**Symptom:** 401 "Token expired"
**Fix:** Log in again to get a new token

### Issue 4: Different JWT_SECRET
**Symptom:** 401 "Invalid token" even with fresh token
**Fix:** Make sure server restarted after .env changes

## Quick Test:

1. **Clear localStorage:**
   ```javascript
   localStorage.clear()
   ```

2. **Try logging in again**

3. **Check the response** - do you get a token?

4. **Try making an API call** - what error do you get?

Tell me what specific error message you're seeing and I can help fix it!

