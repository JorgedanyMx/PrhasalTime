import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = { appId: 'com.phrasalflow.app', appName: 'PhrasalFlow', webDir: 'dist', backgroundColor: '#b9e6d2', plugins: { SystemBars: { style: 'LIGHT' }, CapacitorSQLite: { androidIsEncryption: false, iosIsEncryption: false } } };
export default config;
