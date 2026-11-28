const fs = require('fs');
const path = require('path');

const nextDir = path.resolve(__dirname, '../.next');
const buildIdFile = path.join(nextDir, 'BUILD_ID');

// If a production build exists in .next, clear it so next dev starts fresh
// and avoids 404 chunk mismatch errors
if (fs.existsSync(buildIdFile)) {
  try {
    fs.rmSync(nextDir, { recursive: true, force: true });
    console.log('[Berry Dev] Cleaned stale production build artifacts to prevent 404 chunk errors.');
  } catch (err) {
    // If files are locked, continue silently
  }
}
