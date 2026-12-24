import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = { appId: 'com.phrasalflow.app', appName: 'PhrasalFlow', webDir: 'dist', plugins: { CapacitorSQLite: { androidIsEncryption: false, iosIsEncryption: false } } };
export default config;
