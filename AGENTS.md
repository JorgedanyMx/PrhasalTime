# Reglas del repo
- Comandos: `npm run dev | typecheck | test | build | sync`. Node >= 22.12; Android requiere JDK 21 y Android SDK.
- Especificación: `PROMPT_MAESTRO.md`. Una fase por turno y esperar confirmación.
- TS estricto, sin `any`, sin stubs ni botones muertos. UI en español, ejercicios en inglés.
- Versiones exactas en package.json.
- APK: `.github/workflows/apk.yml`, firmado con la clave de pruebas `ci/debug.keystore` (no sirve para Play Store).
