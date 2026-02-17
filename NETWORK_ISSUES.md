# Fix Network/Tunnel Issues

## Problem
`ngrok tunnel took too long to connect` - This happens when the tunnel service is slow or blocked.

## Solutions

### Option 1: Use Localhost (Recommended)
```bash
npx expo start --localhost
```
Or run: `START_APP.bat`

This works if your phone and computer are on the same WiFi network.

### Option 2: Use LAN
```bash
npx expo start --lan
```

### Option 3: Use Your Custom Script
```bash
npm run expo:dev
```
This uses your Replit configuration which should work.

### Option 4: Try Tunnel Again (if needed)
```bash
# Wait a bit and try again
npx expo start --tunnel
```

## Which Mode to Use?

### Localhost Mode (--localhost)
- ✅ Fastest
- ✅ Most reliable
- ✅ Works on same WiFi
- ❌ Requires same network

### LAN Mode (--lan)
- ✅ Works on local network
- ✅ Good for testing
- ❌ Requires same WiFi

### Tunnel Mode (--tunnel)
- ✅ Works anywhere
- ✅ No WiFi needed
- ❌ Can be slow
- ❌ Sometimes times out

## Recommended Steps

1. **Stop the current process** (Ctrl+C)

2. **Start without tunnel**:
   ```bash
   npx expo start --localhost
   ```

3. **Connect your phone**:
   - Make sure phone and computer are on same WiFi
   - Scan QR code with Expo Go app
   - Or press 'a' for Android emulator

4. **If localhost doesn't work**, try:
   ```bash
   npx expo start --lan
   ```

## For Replit Environment

Since you're using Replit, use your custom script:
```bash
npm run expo:dev
```

This is configured in package.json with the correct Replit settings.

## Quick Fix

Run this command instead:
```bash
npx expo start --localhost
```

Or just run:
```bash
START_APP.bat
```
