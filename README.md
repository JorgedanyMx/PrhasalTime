# PhrasalFlow
Requiere Node 22.12+.

- Web/PWA: `npm ci && npm run build`, publica `dist/`.
- Android: GitHub Actions (workflow APK), o `npm run sync` y `cd android && ./gradlew assembleDebug` (JDK 21 y Android SDK).
- iOS: en un Mac con Xcode, `npm run build && npx cap add ios && npx cap sync ios && npx cap open ios`.
- Pruebas: `npm run typecheck && npm test`.
