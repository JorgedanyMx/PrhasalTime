import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = { appId: 'com.phrasalflow.app', appName: 'PhrasalFlow', webDir: 'dist', backgroundColor: '#fdebd8', plugins: { SystemBars: { style: 'LIGHT' }, CapacitorSQLite: { androidIsEncryption: false, iosIsEncryption: false } } };
export default config;
