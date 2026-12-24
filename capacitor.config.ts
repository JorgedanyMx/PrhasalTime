import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = { appId: 'com.phrasalflow.app', appName: 'PhrasalFlow', webDir: 'dist', backgroundColor: '#0b0f17', plugins: { SystemBars: { style: 'DARK' }, CapacitorSQLite: { androidIsEncryption: false, iosIsEncryption: false } } };
export default config;
