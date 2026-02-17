# 📱 Complete Guide to Build APK with Expo

## Prerequisites

Before you start, make sure you have:
- ✅ Expo account (create at https://expo.dev)
- ✅ Node.js installed
- ✅ Your app working properly in development
- ✅ All your logo images in place

---

## Method 1: EAS Build (Recommended - Cloud Build)

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

Enter your Expo username and password.

### Step 3: Configure EAS Build

```bash
eas build:configure
```

This will create an `eas.json` file in your project.

### Step 4: Update eas.json (if needed)

The file should look like this:

```json
{
  "cli": {
    "version": ">= 5.2.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "apk"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

### Step 5: Build APK for Preview/Testing

```bash
eas build -p android --profile preview
```

**What happens:**
- Expo uploads your code to their servers
- Builds the APK in the cloud
- Takes 10-20 minutes
- You'll get a download link when done

### Step 6: Build APK for Production

```bash
eas build -p android --profile production
```

### Step 7: Download Your APK

Once the build completes:
1. You'll get a link in the terminal
2. Or visit https://expo.dev/accounts/[your-username]/projects/eazybicart/builds
3. Download the APK file
4. Install it on your Android device

---

## Method 2: Local Build (Without Cloud)

### Step 1: Install Expo CLI

```bash
npm install -g expo-cli
```

### Step 2: Prebuild Native Projects

```bash
npx expo prebuild
```

This creates `android` and `ios` folders.

### Step 3: Install Android Studio

Download from: https://developer.android.com/studio

### Step 4: Build APK Locally

```bash
cd android
./gradlew assembleRelease
```

**Windows:**
```bash
cd android
gradlew.bat assembleRelease
```

### Step 5: Find Your APK

The APK will be at:
```
android/app/build/outputs/apk/release/app-release.apk
```

---

## Important Configuration Checks

### 1. Update app.json

Make sure these are set correctly:

```json
{
  "expo": {
    "name": "Eazy Bi Cart",
    "slug": "eazybicart",
    "version": "1.0.0",
    "android": {
      "package": "com.eazybicart",
      "versionCode": 1,
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/icon.png",
        "backgroundColor": "#FFFFFF"
      },
      "permissions": []
    }
  }
}
```

### 2. Check Package Name

Your package name is: `com.eazybicart`

### 3. Version Numbers

- `version`: "1.0.0" (user-facing)
- `versionCode`: 1 (internal, increment for each release)

---

## Quick Commands Reference

### EAS Build Commands

```bash
# Login
eas login

# Configure
eas build:configure

# Build Preview APK (for testing)
eas build -p android --profile preview

# Build Production APK
eas build -p android --profile production

# Check build status
eas build:list

# View build details
eas build:view [build-id]
```

### Local Build Commands

```bash
# Prebuild
npx expo prebuild

# Build APK (in android folder)
./gradlew assembleRelease

# Build AAB (for Play Store)
./gradlew bundleRelease

# Clean build
./gradlew clean
```

---

## Troubleshooting

### Issue: "No Android SDK found"

**Solution:**
1. Install Android Studio
2. Open Android Studio > SDK Manager
3. Install Android SDK Platform 33 or higher
4. Set ANDROID_HOME environment variable

### Issue: "Build failed - missing credentials"

**Solution:**
```bash
eas credentials
```
Follow prompts to generate keystore.

### Issue: "Out of memory during build"

**Solution:**
Add to `android/gradle.properties`:
```
org.gradle.jvmargs=-Xmx4096m
```

### Issue: "Module not found"

**Solution:**
```bash
npm install
npx expo prebuild --clean
```

---

## Testing Your APK

### On Physical Device

1. Enable "Install from Unknown Sources" in Settings
2. Transfer APK to phone via:
   - USB cable
   - Email
   - Cloud storage (Google Drive, Dropbox)
   - Direct download link
3. Open APK file and install

### On Emulator

1. Open Android Studio
2. Start an emulator
3. Drag and drop APK onto emulator

---

## File Sizes

- **Development APK**: ~50-80 MB
- **Production APK**: ~30-50 MB (optimized)
- **AAB (for Play Store)**: ~20-30 MB

---

## Next Steps After Building

### For Testing
1. Install APK on test devices
2. Test all features
3. Check for crashes
4. Verify performance

### For Distribution

**Option 1: Direct Distribution**
- Share APK file directly
- Host on your website
- Use services like Firebase App Distribution

**Option 2: Google Play Store**
- Build AAB instead of APK
- Create Google Play Console account ($25 one-time fee)
- Upload AAB
- Fill in store listing
- Submit for review

---

## Build Optimization Tips

### 1. Reduce APK Size

In `app.json`:
```json
{
  "expo": {
    "android": {
      "enableProguardInReleaseBuilds": true,
      "enableShrinkResourcesInReleaseBuilds": true
    }
  }
}
```

### 2. Enable Hermes (Faster Performance)

In `app.json`:
```json
{
  "expo": {
    "jsEngine": "hermes"
  }
}
```

### 3. Optimize Images

- Use WebP format
- Compress images
- Use appropriate resolutions

---

## Recommended: EAS Build (Cloud)

**Pros:**
✅ No Android Studio needed
✅ No local setup required
✅ Builds in the cloud
✅ Automatic signing
✅ Easy to use
✅ Works on any OS

**Cons:**
❌ Requires internet
❌ Takes 10-20 minutes
❌ Limited free builds (30/month)

**Cost:**
- Free: 30 builds/month
- Paid: Unlimited builds ($29/month)

---

## Step-by-Step: First Time Build

### Complete Workflow

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configure
eas build:configure

# 4. Build Preview APK
eas build -p android --profile preview

# 5. Wait for build to complete (10-20 min)
# You'll get a download link

# 6. Download and install APK on your phone

# 7. Test the app

# 8. If everything works, build production
eas build -p android --profile production
```

---

## Common Questions

**Q: Do I need a Mac to build Android APK?**
A: No, you can build Android APK on Windows, Mac, or Linux.

**Q: Can I build for free?**
A: Yes, EAS offers 30 free builds per month.

**Q: How long does it take?**
A: Cloud build: 10-20 minutes. Local build: 5-10 minutes.

**Q: What's the difference between APK and AAB?**
A: APK is for direct installation. AAB is for Google Play Store (smaller size).

**Q: Can I update the app after release?**
A: Yes, increment version numbers and build again.

---

## Support

If you encounter issues:
1. Check Expo documentation: https://docs.expo.dev
2. Expo forums: https://forums.expo.dev
3. Discord: https://chat.expo.dev

---

## Summary

**Easiest Method:**
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Download the APK from the link provided and install on your device!

Good luck with your build! 🚀
