# OneCraft — Samsung One UI Customization Studio

A lightweight, gesture-smooth customization studio designed for Samsung Galaxy devices, engineered to run effortlessly even on 1GB RAM / 1000mAh hardware.

## Features

- **Lock Screen Studio**: 6 typography & analog clock styles, scale/tint/alignment controls, reorderable lock screen widgets, corner shortcuts, 4 flagship wallpapers, and low-memory throttled dynamic live wallpapers.
- **Sound & Haptics**: Built-in Web Audio chimes and `.mp3` file selection for ringtones, notifications, and alarms, plus a Tap-to-Compose custom vibration studio and per-contact / per-app overrides.
- **Navigation & Quick Bar**: Swipe gesture navigation, 3-button Samsung layout, immersive mode, bar height tuning, and customizable Quick Settings tile grids.
- **Extras & 1000mAh Eco Engine**: Always-On Display (AOD) with pixel shift, one-handed Edge Panel, automated battery/night routines, JSON profile backup, and an Eco Engine that caps FPS to 15fps and disables heavy blur filters.

## Signed Android APK

Every push to `main` runs `.github/workflows/build-signed-apk.yml`, which builds the Vite bundle, wraps it with Capacitor Android, signs the `.apk` with `apksigner`, and publishes the ready-to-install `OneCraft-signed.apk` under **Actions** artifacts and **Releases**.

To sign with your own persistent keystore, add `ANDROID_KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` under **Settings → Secrets and variables → Actions**.
