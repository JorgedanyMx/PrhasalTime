import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwind(), VitePWA({
    registerType: 'autoUpdate',
    // En el APK se publica un worker que se elimina solo y borra la caché de versiones anteriores.
    selfDestroying: mode === 'android',
    manifest: { name: 'PhrasalFlow', short_name: 'PhrasalFlow', lang: 'es', theme_color: '#fdebd8', background_color: '#fdebd8', display: 'standalone',
      icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) },
  })],
}));
