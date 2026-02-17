# 🚀 Quick Start: Build Your APK in 5 Minutes

## The Fastest Way (Recommended)

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
```
- If you don't have an account, create one at https://expo.dev

### Step 3: Build Your APK
```bash
eas build -p android --profile preview
```

### Step 4: Wait & Download
- Build takes 10-20 minutes
- You'll get a download link in the terminal
- Or check: https://expo.dev

### Step 5: Install on Phone
- Download the APK
- Transfer to your Android phone
- Enable "Install from Unknown Sources"
- Install and test!

---

## That's It! 🎉

Your APK is ready to install and share!

---

## What Just Happened?

1. ✅ EAS CLI installed
2. ✅ Logged into Expo
3. ✅ Code uploaded to Expo servers
4. ✅ APK built in the cloud
5. ✅ Download link provided

---

## Next Build

For production-ready APK:
```bash
eas build -p android --profile production
```

---

## Troubleshooting

### "eas: command not found"
```bash
npm install -g eas-cli
```

### "Not logged in"
```bash
eas login
```

### "Build failed"
Check the build logs at: https://expo.dev

---

## Files Already Configured ✅

- ✅ `app.json` - App configuration
- ✅ `eas.json` - Build configuration
- ✅ Package name: `com.eazybicart`
- ✅ Version: 1.0.0
- ✅ Icons configured

---

## Free Tier Limits

- 30 builds per month (free)
- Unlimited builds with paid plan ($29/month)

---

## Need Help?

See `BUILD_APK_GUIDE.md` for detailed instructions.
