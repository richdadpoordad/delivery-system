#!/usr/bin/env node

/**
 * Kill process using a specific port
 * Usage: node scripts/kill-port.js [port]
 */

const { execSync } = require('child_process');
const port = process.argv[2] || 3001;

console.log(`🔍 Checking for processes on port ${port}...`);

try {
  if (process.platform === 'win32') {
    // Windows
    const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const lines = output.split('\n').filter(line => line.includes('LISTENING'));
    
    const pids = new Set();
    lines.forEach(line => {
      const parts = line.trim().split(/\s+/);
      const pid = parts[parts.length - 1];
      if (pid && !isNaN(pid)) {
        pids.add(pid);
      }
    });

    if (pids.size > 0) {
      pids.forEach(pid => {
        console.log(`🔪 Killing process ${pid}...`);
        try {
          execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
        } catch (e) {
          // Process might already be dead
        }
      });
      console.log(`✅ Port ${port} is now free!`);
    } else {
      console.log(`✅ Port ${port} is already free!`);
    }
  } else {
    // Unix-like systems (Linux, macOS)
    try {
      const output = execSync(`lsof -ti:${port}`, { encoding: 'utf8' });
      const pids = output.trim().split('\n').filter(Boolean);
      
      if (pids.length > 0) {
        pids.forEach(pid => {
          console.log(`🔪 Killing process ${pid}...`);
          execSync(`kill -9 ${pid}`, { stdio: 'ignore' });
        });
        console.log(`✅ Port ${port} is now free!`);
      } else {
        console.log(`✅ Port ${port} is already free!`);
      }
    } catch (e) {
      console.log(`✅ Port ${port} is already free!`);
    }
  }
} catch (error) {
  console.log(`✅ Port ${port} is already free!`);
}

process.exit(0);
