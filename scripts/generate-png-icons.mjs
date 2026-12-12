import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function crc32(buf) {
  let crc = 0 ^ (-1);
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ (-1)) >>> 0;
}

const table = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  table[i] = c >>> 0;
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcData = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcData), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function generateWeatherIconPNG(size, isMaskable = false) {
  // Generate RGBA buffer
  const rawData = Buffer.alloc((size * 4 + 1) * size);

  const cx = size / 2;
  const cy = size / 2;
  const cornerRadius = isMaskable ? 0 : size * 0.22;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * (size * 4 + 1);
    rawData[rowOffset] = 0; // PNG filter type 0: None

    for (let x = 0; x < size; x++) {
      const pixelOffset = rowOffset + 1 + x * 4;

      // Distance from center
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Base background gradient: #020617 to #1e1b4b
      const t = (x + y) / (size * 2);
      let r = Math.round(2 + t * 28);
      let g = Math.round(6 + t * 21);
      let b = Math.round(23 + t * 52);
      let a = 255;

      // Rounded rect check if not maskable
      if (!isMaskable) {
        const borderDistX = Math.max(0, Math.abs(dx) - (cx - cornerRadius));
        const borderDistY = Math.max(0, Math.abs(dy) - (cy - cornerRadius));
        const cornerDist = Math.sqrt(borderDistX * borderDistX + borderDistY * borderDistY);
        if (cornerDist > cornerRadius) {
          a = 0;
        }
      }

      if (a > 0) {
        // Draw Sun (gold circle)
        const sunDx = x - (cx + size * 0.15);
        const sunDy = y - (cy - size * 0.15);
        const sunDist = Math.sqrt(sunDx * sunDx + sunDy * sunDy);
        const sunRadius = size * 0.16;

        if (sunDist < sunRadius) {
          const sunT = sunDist / sunRadius;
          r = Math.round(253 - sunT * 10);
          g = Math.round(224 - sunT * 110);
          b = Math.round(71 - sunT * 50);
        }

        // Draw Cloud (cyan/blue gradient body)
        // Cloud composed of 3 overlapping circles and a base
        const c1x = cx - size * 0.12;
        const c1y = cy + size * 0.05;
        const c1r = size * 0.15;

        const c2x = cx + size * 0.02;
        const c2y = cy - size * 0.08;
        const c2r = size * 0.19;

        const c3x = cx + size * 0.16;
        const c3y = cy + size * 0.04;
        const c3r = size * 0.14;

        const d1 = Math.sqrt((x - c1x) ** 2 + (y - c1y) ** 2);
        const d2 = Math.sqrt((x - c2x) ** 2 + (y - c2y) ** 2);
        const d3 = Math.sqrt((x - c3x) ** 2 + (y - c3y) ** 2);
        const inCloudBase = (x >= c1x && x <= c3x && y >= cy && y <= cy + size * 0.18);

        if (d1 < c1r || d2 < c2r || d3 < c3r || inCloudBase) {
          // Cyan to vibrant blue gradient
          const cloudT = (x - (cx - size * 0.2)) / (size * 0.4);
          r = Math.round(56 - cloudT * 20);
          g = Math.round(189 - cloudT * 80);
          b = Math.round(248 - cloudT * 15);
        }

        // Rain drops / lightning accents
        const inDrop1 = (Math.abs(x - (cx - size * 0.08)) < size * 0.015 && y >= cy + size * 0.22 && y <= cy + size * 0.32);
        const inDrop2 = (Math.abs(x - (cx + size * 0.04)) < size * 0.015 && y >= cy + size * 0.22 && y <= cy + size * 0.34);
        if (inDrop1 || inDrop2) {
          r = 56;
          g = 189;
          b = 248;
        }
      }

      rawData[pixelOffset] = r;
      rawData[pixelOffset + 1] = g;
      rawData[pixelOffset + 2] = b;
      rawData[pixelOffset + 3] = a;
    }
  }

  // Deflate IDAT
  const compressedData = zlib.deflateSync(rawData);

  // Build PNG chunks
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA color type
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const ihdrChunk = createChunk('IHDR', ihdr);
  const idatChunk = createChunk('IDAT', compressedData);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// 192x192 PNG
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), generateWeatherIconPNG(192, false));
console.log('Created public/pwa-192x192.png');

// 512x512 PNG
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), generateWeatherIconPNG(512, false));
console.log('Created public/pwa-512x512.png');

// 512x512 Maskable PNG
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), generateWeatherIconPNG(512, true));
console.log('Created public/pwa-maskable-512x512.png');

// 180x180 Apple Touch Icon PNG
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), generateWeatherIconPNG(180, false));
console.log('Created public/apple-touch-icon.png');

// favicon.ico (can be a 48x48 PNG or copied)
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), generateWeatherIconPNG(48, false));
console.log('Created public/favicon.ico');
