# Impeached — Android APK Build Guide

## Build Web Bundle
```bash
npm install
npm run build
```

## Build Android APK with Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

The generated APK will be located at:
`android/app/build/outputs/apk/debug/app-debug.apk`
