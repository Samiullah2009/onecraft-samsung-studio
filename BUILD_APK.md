# Building a Signed Android APK with GitHub Actions

This repository includes `.github/workflows/build-signed-apk.yml` and `capacitor.config.ts` to package **OneCraft** as a lightweight Android `.apk`.

## 1. Create a Release Keystore (Once)

```bash
keytool -genkey -v -keystore onecraft-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias onecraft
```

Encode it to Base64:

```bash
base64 -w 0 onecraft-release.jks
```

## 2. Add Repository Secrets on GitHub

Go to **Settings → Secrets and variables → Actions** and add:

- `ANDROID_KEYSTORE_BASE64` — Base64 string of `onecraft-release.jks`
- `KEYSTORE_PASSWORD` — Your keystore password
- `KEY_ALIAS` — `onecraft`
- `KEY_PASSWORD` — Your key password

## 3. Run the Workflow

Push to `main` or run **Build Signed Android APK** manually from the **Actions** tab, then download `OneCraft-signed-release-apk`.
