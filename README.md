# Huellas — Mobile App (React Native + Expo)

Android application for **Huellas (Bitácora de Mascotas Perdidas y Adopción)** built with **Expo**, **Expo Router**, **TypeScript**, and the **Huellas** design system from Google Stitch.

## Setup

1. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to your running/deployed NestJS API:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies and start Expo:
   ```bash
   npm install
   npx expo start --android
   ```

## Build Android `.apk` (EAS Build)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

For production APK pointing at your deployed API, set `EXPO_PUBLIC_API_URL` in EAS environment variables or `.env` before running the build.
