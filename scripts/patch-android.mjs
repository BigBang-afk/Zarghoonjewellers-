// Sets the app's name, package id, version and Play-friendly settings after `cap add android`.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const build = Number(process.argv[2] || 1);
const gradle = 'android/app/build.gradle';
let g = readFileSync(gradle, 'utf8');
g = g.replace(/versionCode \d+/, `versionCode ${build}`).replace(/versionName "[^"]*"/, `versionName "1.0.${build}"`);
writeFileSync(gradle, g);

// Phones without internet still open the app (cached data). Allow only https.
const mf = 'android/app/src/main/AndroidManifest.xml';
let m = readFileSync(mf, 'utf8');
if (!m.includes('usesCleartextTraffic')) m = m.replace('<application', '<application\n        android:usesCleartextTraffic="false"');
if (!m.includes('ACCESS_NETWORK_STATE')) m = m.replace('<uses-permission android:name="android.permission.INTERNET" />',
  '<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />');
// Let the app open WhatsApp, the dialer and maps on Android 11+.
if (!m.includes('<queries>')) m = m.replace('</manifest>', `    <queries>
        <intent><action android:name="android.intent.action.VIEW" /><data android:scheme="https" /></intent>
        <intent><action android:name="android.intent.action.DIAL" /></intent>
        <package android:name="com.whatsapp" />
        <package android:name="com.whatsapp.w4b" />
    </queries>
</manifest>`);
writeFileSync(mf, m);

const strings = 'android/app/src/main/res/values/strings.xml';
if (existsSync(strings)) {
  let s = readFileSync(strings, 'utf8');
  s = s.replace(/<string name="app_name">[^<]*<\/string>/, '<string name="app_name">Zarghoon</string>')
       .replace(/<string name="title_activity_main">[^<]*<\/string>/, '<string name="title_activity_main">Zarghoon Jewellers</string>');
  writeFileSync(strings, s);
}
console.log('Android project patched, versionCode', build);
