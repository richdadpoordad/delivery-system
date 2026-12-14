# 🚀 Start Berry Delivery Servers

## Quick Start (PowerShell)

### Option 1: Two Separate Terminals (Recommended)

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

Wait until you see:
```
✅ [Database] PostgreSQL connected successfully
✅ [Redis] Connected to Redis (or warning if skipped)
🚀 Berry Delivery API running on http://localhost:4000
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

Wait until you see:
```
✓ Ready in X.Xs
○ Local: http://localhost:3001
```

### Option 2: Use PowerShell Script (Both at once)

Create `start.ps1` in root directory:
```powershell
# Start backend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"

# Wait 5 seconds for backend to start
Start-Sleep -Seconds 5

# Start frontend in background
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "✅ Servers starting..."
Write-Host "Backend: http://localhost:4000"
Write-Host "Frontend: http://localhost:3001"
```

Then run:
```powershell
.\start.ps1
```

## Verify Servers Are Running

### Check Backend:
```powershell
# PowerShell
Invoke-RestMethod -Uri http://localhost:4000/health

# Or open in browser:
# http://localhost:4000/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected",
  "redis": "ready",
  "timestamp": "2026-11-04T..."
}
```

### Check Frontend:
Open browser: http://localhost:3001

You should see the Berry Delivery landing page.

## Common Issues & Fixes

### Issue 1: "Port 4000 is already in use"
**Cause:** Another process is using port 4000.

**Fix:**
```powershell
# Find process using port 4000
netstat -ano | findstr :4000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Then restart backend
cd backend
npm run dev
```

### Issue 2: "Port 3001 is already in use"
**Cause:** Another Next.js app or process is using port 3001.

**Fix:**
```powershell
# Find and kill process
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Then restart frontend
cd frontend
npm run dev
```

### Issue 3: Backend shows "Database: disconnected"
**Cause:** PostgreSQL connection issue.

**Fix:**
1. Check `.env` has valid `DATABASE_URL`
2. Test connection:
   ```powershell
   cd backend
   npm run db:test
   ```
3. If Neon database, check if it's sleeping (free tier)
4. Try to wake it up by visiting Neon dashboard

### Issue 4: "Redis connection failed"
**Cause:** Redis not installed or not running.

**Fix - Option A (Skip Redis):**
Redis is optional. The app will work without it. Just ignore the warning.

**Fix - Option B (Install Redis):**
```powershell
# Using Chocolatey
choco install redis-64

# Start Redis
redis-server
```

### Issue 5: ERR_CONNECTION_REFUSED on frontend
**Cause:** Backend not running.

**Fix:**
1. Make sure backend is running: `cd backend && npm run dev`
2. Check backend logs for errors
3. Verify backend is on port 4000: http://localhost:4000/health

### Issue 6: 503 Service Unavailable
**Cause:** Database connection failed.

**Fix:**
1. Check database credentials in `.env`
2. Ensure database is accessible
3. Run migrations: `cd backend && npm run db:push`
4. Check backend terminal for detailed error

## Stop Servers

### If started in separate terminals:
Press `Ctrl+C` in each terminal window

### If started with script:
Close the PowerShell windows or press `Ctrl+C` in each

### Force kill all Node processes (last resort):
```powershell
# Kill all Node.js processes
taskkill /F /IM node.exe
```

## Development Workflow

### 1. First Time Setup:
```powershell
# Install dependencies
cd backend
npm install

cd ../frontend
npm install

# Setup database
cd ../backend
npm run db:push
npm run seed

# Start servers (see above)
```

### 2. Daily Development:
```powershell
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

### 3. Reset Database:
```powershell
cd backend
npm run db:reset
npm run seed
```

## Environment Check

Before starting, ensure `.env` file has:

```bash
# Required
NODE_ENV=development
PORT=4000
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3001
FRONTEND_URL=http://localhost:3001
DATABASE_URL="postgresql://..."
JWT_SECRET="..."
REFRESH_TOKEN_SECRET="..."

# Google OAuth
GOOGLE_CLIENT_ID="857448558675-..."
GOOGLE_CLIENT_SECRET="GOCSPX-..."
GOOGLE_CALLBACK_URL="http://localhost:3001/api/auth/google-callback"

# Email
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="melesemuche70@gmail.com"
EMAIL_PASSWORD="..."
EMAIL_FROM="Berry Delivery <melesemuche70@gmail.com>"
```

## Success Indicators

### Backend Started Successfully:
```
✅ [Database] PostgreSQL connected successfully
⚠️  [Redis] Redis connection skipped (or ✅ Connected to Redis)
🚀 Berry Delivery API running on http://localhost:4000
```

### Frontend Started Successfully:
```
✓ Ready in 3.2s
○ Local: http://localhost:3001
```

### Both Working:
- http://localhost:4000/health returns 200 OK
- http://localhost:3001 shows landing page
- Login/register works
- No console errors (except DevTools suggestion)

## Quick Test

Once both servers are running:

1. **Open:** http://localhost:3001
2. **Click:** "Get Started" or "Sign In"
3. **Register** with email or Google OAuth
4. **Success:** You should be redirected to dashboard

## Logs Location

- Backend logs: Terminal where you ran `npm run dev`
- Frontend logs: Browser console (F12)
- Build errors: Next.js terminal

## Need Help?

Check these files:
- `ENVIRONMENT_VARIABLES_COMPLETE.md` - All environment variables
- `GOOGLE_OAUTH_DEBUG.md` - Google OAuth troubleshooting
- `GOOGLE_OAUTH_SSL_FIX.md` - SSL certificate issues
- Backend logs for specific errors
