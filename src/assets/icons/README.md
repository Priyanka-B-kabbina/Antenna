# Extension Icons

Chrome extensions require PNG format icons in three sizes: 16x16, 48x48, and 128x128 pixels.

## Quick Setup (Option 1): Use SVG files provided

SVG files have been created for you. Convert them to PNG using one of these methods:

### Method 1: Online converter
1. Go to https://cloudconvert.com/svg-to-png
2. Upload each SVG file (icon16.svg, icon48.svg, icon128.svg)
3. Convert to PNG
4. Save as icon16.png, icon48.png, icon128.png in this directory

### Method 2: Using command line (if you have ImageMagick)
```bash
convert icon16.svg icon16.png
convert icon48.svg icon48.png
convert icon128.svg icon128.png
```

### Method 3: Using Chrome DevTools
1. Open each SVG in Chrome
2. Right-click → Inspect → Take screenshot
3. Save as PNG

## Quick Setup (Option 2): Create simple colored squares

If you want to test the extension immediately, you can create simple PNG files:

1. Open any image editor (Paint, Photoshop, GIMP, Figma, etc.)
2. Create three images:
   - 16x16 pixels → save as `icon16.png`
   - 48x48 pixels → save as `icon48.png`
   - 128x128 pixels → save as `icon128.png`
3. Fill with a solid color (e.g., #4A90E2 blue)
4. Add a white "L" letter in the center
5. Save all three in this directory

## Current Icon Design

The icons use:
- **Color**: Blue gradient (#4A90E2 to #357ABD)
- **Letter**: "L" for "Leads"
- **Style**: Modern, rounded corners
- **Feel**: Professional, trustworthy

## Customization

Feel free to replace these with your own brand icons! Just make sure to:
- Use PNG format
- Keep the three required sizes (16x16, 48x48, 128x128)
- Update file names to match manifest.json references
