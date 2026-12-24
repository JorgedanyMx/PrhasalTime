# Arquitectura
UI (features) → servicios de `core` → adaptadores. La UI nunca importa Dexie, SQLite ni motores TTS.

## Contratos previstos
- `StorageAdapter`: Dexie (web) / SQLite (nativo), con migraciones versionadas.
- `TTSProvider`: Web Speech → TTS nativo → neuronal opt-in en Worker.
- `OnlineLookupService`: local primero; en línea con timeout, AbortController, caché y atribución.
- Tipos derivados de Zod en `src/types/schemas.ts`.

## Invariantes
- Actualizar o borrar un pack solo toca filas `official_pack` de ese `packId`; progreso y notas se guardan aparte.
- Ninguna descarga pesada sin consentimiento.

## Decisiones (Fase 0)
- Capacitor 8, no 9: el CLI 9 exige Node 24.
- ts-fsrs 5, no 6: la 6 exige Node 24.
- TypeScript 5.9 y Vite 7: líneas maduras.
