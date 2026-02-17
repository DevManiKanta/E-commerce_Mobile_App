# Fix Splash Screen Logo - Step by Step

## Problem
The old pink/red shopping bag logo is showing on the splash screen instead of your new blue "Eazy Bi Cart" logo.

## Why This Happens
Expo caches the splash screen image. Even though you updated `app.json` to use `icon.png`, the old cached image is still being used.

## Solution - Follow These Steps

### Step 1: Verify Your Logo File
Make sure your new logo is saved as:
- **File**: `assets/images/icon.png`
- **Format**: PNG with transparent background
- **Size**: At least 1024x1024px
- **Content**: Your blue shopping cart "e" logo

### Step 2: Clear All Caches

**Option A - Run the batch file (Easiest):**
```bash
CLEAR_SPLASH_CACHE.bat
```

**Option B - Manual commands:**
```bash
# Stop the Expo server first (Ctrl+C)

# Delete Expo cache
rmdir /s /q .expo

# Delete node_modules cache
rmdir /s /q node_modules\.cache

# Clear Metro bundler cache
npx expo start -c
```

### Step 3: Delete App from Device/Emulator
**IMPORTANT**: You must delete the app from your phone/emulator:
1. Long press the app icon
2. Select "Uninstall" or "Delete"
3. This removes the cached splash screen from the device

### Step 4: Restart Everything
```bash
# Clear cache and start fresh
npx expo start -c

# Or use your custom script
npm run expo:dev
```

### Step 5: Reinstall the App
1. Scan the QR code again with Expo Go
2. Or press 'a' for Android / 'i' for iOS in the terminal
3. The app will install fresh with your new logo

## Current Configuration (Already Set)

✅ `app.json` is configured correctly:
```json
{
  "splash": {
    "image": "./assets/images/icon.png",
    "resizeMode": "contain",
    "backgroundColor": "#ffffff"
  }
}
```

## Troubleshooting

### If logo still doesn't change:

1. **Check the icon.png file**
   ```bash
   dir assets\images\icon.png
   ```
   Make sure it's your new logo, not the old one

2. **Clear device cache**
   - Android: Settings > Apps > Expo Go > Clear Cache
   - iOS: Delete and reinstall Expo Go app

3. **Clear Windows temp cache**
   ```bash
   rmdir /s /q %LOCALAPPDATA%\Expo
   ```

4. **Nuclear option - Full clean**
   ```bash
   # Delete node_modules and reinstall
   rmdir /s /q node_modules
   npm install
   npx expo start -c
   ```

## Expected Result

After following these steps, you should see:
- **Splash Screen**: Your blue "Eazy Bi Cart" logo on white background
- **App Icon**: Your blue logo (on device home screen)
- **Header**: Your logo + "Eazy Bi Cart" text

## Quick Commands

```bash
# 1. Clear cache
CLEAR_SPLASH_CACHE.bat

# 2. Delete app from device

# 3. Start fresh
npx expo start -c

# 4. Reinstall app
```

## Notes

- The splash screen shows for 1-2 seconds when the app launches
- It's different from the app icon (home screen icon)
- Both use the same `icon.png` file
- Cache clearing is essential for splash screen updates
