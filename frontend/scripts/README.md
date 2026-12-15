# Frontend Development Scripts

## 🚀 Quick Start

```bash
# Start development server (automatically kills port conflicts)
npm run dev

# Or use the clean version (same as above)
npm run dev:clean
```

## 📜 Available Scripts

### `npm run dev`
Starts the Next.js development server on port 3001.
- ✅ Automatically kills any process using port 3001
- ✅ Cleans development cache (.next folder)
- ✅ Starts the server fresh

### `npm run kill-port`
Kills any process using port 3001.
```bash
npm run kill-port
```

### `npm run clean`
Cleans the Next.js cache (.next folder).
```bash
npm run clean
```

### `npm run build`
Builds the production version.
```bash
npm run build
```

### `npm run start`
Starts the production server on port 3001.
```bash
npm run start
```

### `npm run lint`
Runs TypeScript type checking and ESLint.
```bash
npm run lint
```

## 🛠️ Manual Port Management

### Kill specific port (Node.js script - cross-platform)
```bash
node scripts/kill-port.js 3001
```

### Kill specific port (PowerShell - Windows only)
```powershell
.\scripts\start-dev.ps1
```

## ❌ Troubleshooting

### "Port 3001 is already in use"

**Solution 1 (Recommended):**
```bash
npm run dev
```
This automatically kills the conflicting process and starts fresh.

**Solution 2 (Manual):**
```bash
# Kill the port
npm run kill-port

# Then start normally
npm run dev
```

**Solution 3 (PowerShell on Windows):**
```powershell
# Find process using port 3001
Get-NetTCPConnection -LocalPort 3001

# Kill it
Stop-Process -Id <PID> -Force

# Start server
npm run dev
```

**Solution 4 (Use different port):**
```bash
# Clean cache
npm run clean

# Start on different port
next dev -p 3002
```

## 🔧 Development Tips

### Hot Reload Issues
If hot reload stops working:
```bash
npm run dev:clean
```

### Cache Issues
If you see stale data or unexpected behavior:
```bash
npm run clean
npm run dev
```

### TypeScript Errors
Check for TypeScript errors before building:
```bash
npm run lint
```

## 📁 Script Files

- `kill-port.js` - Cross-platform script to kill process on specific port
- `start-dev.ps1` - PowerShell script for Windows (alternative)
- `clean-dev.js` - Cleans .next cache folder

## 🌐 Server URLs

- **Development**: http://localhost:3001
- **Production**: Depends on deployment (Vercel: auto-assigned)

## 🔗 Related

- Backend runs on port 4000
- API endpoints: http://localhost:4000/api
