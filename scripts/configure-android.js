/* scripts/configure-android.js — Atur tema merah GO & ikon APK Android tanpa Android Studio */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const RES_DIR = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');

if (!fs.existsSync(RES_DIR)) {
  console.log('[SKIP] Folder android/ belum ada, lewati konfigurasi resource Android.');
  process.exit(0);
}

// 1. Set App Name to "SNBT GO 2027 PRO" in strings.xml
const valuesDir = path.join(RES_DIR, 'values');
fs.mkdirSync(valuesDir, { recursive: true });
const stringsXml = `<?xml version='1.0' encoding='utf-8'?>
<resources>
    <string name="app_name">SNBT GO 2027 PRO</string>
    <string name="title_activity_main">SNBT GO 2027 PRO</string>
    <string name="package_name">id.steir.snbtgo2027</string>
    <string name="custom_url_scheme">id.steir.snbtgo2027</string>
</resources>
`;
fs.writeFileSync(path.join(valuesDir, 'strings.xml'), stringsXml, 'utf8');

// 2. Set statusBar & primary colors to GO Red (#DC2626)
const colorsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#DC2626</color>
    <color name="colorPrimaryDark">#B91C1C</color>
    <color name="colorAccent">#FACC15</color>
    <color name="ic_launcher_background">#DC2626</color>
</resources>
`;
fs.writeFileSync(path.join(valuesDir, 'colors.xml'), colorsXml, 'utf8');

const stylesPath = path.join(valuesDir, 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let stylesXml = fs.readFileSync(stylesPath, 'utf8');
  if (!stylesXml.includes('android:statusBarColor')) {
    stylesXml = stylesXml.replace(
      '<item name="android:background">@null</item>',
      '<item name="android:background">@null</item>\n        <item name="android:statusBarColor">@color/colorPrimary</item>'
    );
    fs.writeFileSync(stylesPath, stylesXml, 'utf8');
  }
}

// 3. Adaptive Icon Vector Drawables (Android 8+ exact match to assets/icon.svg)
const drawableDir = path.join(RES_DIR, 'drawable');
const anydpiDir = path.join(RES_DIR, 'mipmap-anydpi-v26');
fs.mkdirSync(drawableDir, { recursive: true });
fs.mkdirSync(anydpiDir, { recursive: true });

const bgDrawableXml = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient
        android:type="linear"
        android:angle="270"
        android:startColor="#DC2626"
        android:centerColor="#F97316"
        android:endColor="#FACC15" />
</shape>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_launcher_background.xml'), bgDrawableXml, 'utf8');

// Foreground inside 108dp adaptive icon viewport (safe center 66dp -> circle r=25, exact bolt path)
const fgVectorXml = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M54,28 A26,26 0 1,1 53.99,28 Z" />
    <path
        android:fillColor="#DC2626"
        android:pathData="M57.71,32.95 L40.38,56.48 L52.76,56.48 L50.29,75.05 L67.62,51.52 L55.24,51.52 Z" />
</vector>
`;
fs.writeFileSync(path.join(drawableDir, 'ic_launcher_foreground.xml'), fgVectorXml, 'utf8');
const drawableV24Dir = path.join(RES_DIR, 'drawable-v24');
if (fs.existsSync(drawableV24Dir)) {
  fs.writeFileSync(path.join(drawableV24Dir, 'ic_launcher_foreground.xml'), fgVectorXml, 'utf8');
}

const adaptiveLauncherXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
</adaptive-icon>
`;
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher.xml'), adaptiveLauncherXml, 'utf8');
fs.writeFileSync(path.join(anydpiDir, 'ic_launcher_round.xml'), adaptiveLauncherXml, 'utf8');

// 4. Generate exact PNG launcher icons (matches assets/icon.svg for Android 5-7 & legacy launchers)
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  crcTable[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xff];
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}
// Exact lightning bolt polygon in 128x128 viewBox from assets/icon.svg
const BOLT_POLY = [
  [70, 30], [42, 68], [62, 68], [58, 98], [86, 60], [66, 60]
];
function pointInPoly(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > py) !== (yj > py)) &&
      (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}
function makeGoIconPng(size, roundOnly) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size * 0.48;
  const rInner = size * (42 / 128);
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    const t = y / Math.max(1, size - 1);
    const bgR = Math.round(t < 0.55 ? 220 + (249 - 220) * (t / 0.55) : 249 + (250 - 249) * ((t - 0.55) / 0.45));
    const bgG = Math.round(t < 0.55 ? 38 + (115 - 38) * (t / 0.55) : 115 + (204 - 115) * ((t - 0.55) / 0.45));
    const bgB = Math.round(t < 0.55 ? 38 + (22 - 38) * (t / 0.55) : 22 + (21 - 22) * ((t - 0.55) / 0.45));
    const vy = (y / size) * 128;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dist = Math.hypot(x - cx, y - cy);
      if (roundOnly && dist > rOuter) {
        raw[idx] = 0; raw[idx + 1] = 0; raw[idx + 2] = 0; raw[idx + 3] = 0;
        continue;
      }
      let r = bgR, g = bgG, b = bgB;
      if (dist <= rInner) {
        const vx = (x / size) * 128;
        if (pointInPoly(vx, vy, BOLT_POLY)) {
          r = 220; g = 38; b = 38;
        } else {
          r = 255; g = 255; b = 255;
        }
      }
      raw[idx] = r; raw[idx + 1] = g; raw[idx + 2] = b; raw[idx + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

const densities = [
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192]
];

for (const [folder, px] of densities) {
  const dir = path.join(RES_DIR, folder);
  if (fs.existsSync(dir)) {
    fs.writeFileSync(path.join(dir, 'ic_launcher.png'), makeGoIconPng(px, false));
    fs.writeFileSync(path.join(dir, 'ic_launcher_round.png'), makeGoIconPng(px, true));
    fs.writeFileSync(path.join(dir, 'ic_launcher_foreground.png'), makeGoIconPng(px, true));
  }
}

console.log('[OK] Nama aplikasi (SNBT GO 2027 PRO), status bar (#DC2626), & ikon petir Android selesai dikonfigurasi.');
try { fs.unlinkSync(path.join(valuesDir, 'ic_launcher_background.xml')); } catch (e) {}
