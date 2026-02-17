# Logo Update Instructions

## Your Logo Files
You have provided two logo variations:
1. **Icon only** - Shopping cart with "e" letter (blue)
2. **Full logo** - Shopping cart icon + "EASY BIZ CART" text (blue)

## Files to Replace

Replace these files in `assets/images/` folder with your logo images:

### 1. App Icon (Icon only version)
- **File**: `icon.png`
- **Size**: 1024x1024px
- **Use**: App icon, header logo
- **Current**: Replace with the shopping cart "e" icon

### 2. Splash Screen (Full logo version)
- **File**: `splash-icon.png`
- **Size**: 2048x2048px (or larger)
- **Use**: Splash screen when app launches
- **Current**: Replace with full "EASY BIZ CART" logo with text

### 3. Favicon (Icon only version)
- **File**: `favicon.png`
- **Size**: 256x256px
- **Use**: Web browser tab icon
- **Current**: Replace with the shopping cart "e" icon

### 4. Android Adaptive Icons
- **File**: `android-icon-foreground.png`
- **Size**: 1024x1024px
- **Use**: Android app icon foreground
- **Current**: Replace with the shopping cart "e" icon

## How to Replace

1. Save your logo images with the exact filenames above
2. Copy them to: `Asset-Manager/Asset-Manager/assets/images/`
3. Overwrite the existing files
4. Restart the Expo development server:
   ```bash
   npm run expo:dev
   ```
   or press `r` in the terminal to reload

## Current App Configuration

✅ App name: "Eazy Bi Cart"
✅ Header text: "Eazy Bi Cart"
✅ Logo size: 32x32px in header
✅ Splash background: White (#ffffff)

## Notes

- The header shows: [Logo Icon] + "Eazy Bi Cart" text
- The splash screen will show your full logo on white background
- Make sure logo images have transparent backgrounds for best results
- PNG format is recommended for logos with transparency
