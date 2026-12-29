import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.resolve(__dirname, '..', 'assets');
fs.mkdirSync(assetsDir, { recursive: true });

// CRC32 table for valid PNG encoding
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// 4x4 supersampled anti-aliased rendering of Nivii's rounded badge + 6-petal purple flower
function renderNiviiIconRgba(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const sub = 4;
  const petals = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3 - Math.PI / 2;
    petals.push({
      x: 0.5 + 0.235 * Math.cos(ang),
      y: 0.5 + 0.235 * Math.sin(ang),
    });
  }

  function roundedRectSdf(x, y, cx, cy, halfSize, radius) {
    const dx = Math.abs(x - cx) - (halfSize - radius);
    const dy = Math.abs(y - cy) - (halfSize - radius);
    const out = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
    const inside = Math.min(Math.max(dx, dy), 0);
    return out + inside - radius;
  }

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < sub; sy++) {
        for (let sx = 0; sx < sub; sx++) {
          const x = (px + (sx + 0.5) / sub) / size;
          const y = (py + (sy + 0.5) / sub) / size;

          const cardDist = roundedRectSdf(x, y, 0.5, 0.5, 0.45, 0.13);
          if (cardDist > 0) continue;

          // Subtle light lilac-white background with crisp thin border
          let r = 255;
          let g = 255;
          let b = 255;
          if (cardDist > -0.022) {
            r = 232;
            g = 226;
            b = 247;
          }

          // Center white ring cutout & purple center
          const centerDist = Math.hypot(x - 0.5, y - 0.5);
          let inPetal = false;
          for (const p of petals) {
            if (Math.hypot(x - p.x, y - p.y) <= 0.138) {
              inPetal = true;
              break;
            }
          }

          if (centerDist <= 0.085) {
            r = 154;
            g = 95;
            b = 255;
          } else if (centerDist <= 0.145) {
            r = 255;
            g = 255;
            b = 255;
          } else if (inPetal) {
            r = 100;
            g = 15;
            b = 245;
          }

          rAcc += r;
          gAcc += g;
          bAcc += b;
          aAcc += 255;
        }
      }

      const samples = sub * sub;
      const idx = (py * size + px) * 4;
      if (aAcc > 0) {
        rgba[idx] = Math.round(rAcc / aAcc * 255);
        rgba[idx + 1] = Math.round(gAcc / aAcc * 255);
        rgba[idx + 2] = Math.round(bAcc / aAcc * 255);
        rgba[idx + 3] = Math.round(aAcc / samples);
      }
    }
  }
  return rgba;
}

function buildIcoFromPngs(entries) {
  // ICONDIR header (6 bytes) + ICONDIRENTRY (16 bytes each)
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = ICO
  header.writeUInt16LE(entries.length, 4);

  const dirEntries = [];
  let offset = 6 + entries.length * 16;

  for (const { size, png } of entries) {
    const dir = Buffer.alloc(16);
    dir[0] = size >= 256 ? 0 : size;
    dir[1] = size >= 256 ? 0 : size;
    dir[2] = 0; // palette
    dir[3] = 0;
    dir.writeUInt16LE(1, 4); // planes
    dir.writeUInt16LE(32, 6); // bpp
    dir.writeUInt32LE(png.length, 8);
    dir.writeUInt32LE(offset, 12);
    dirEntries.push(dir);
    offset += png.length;
  }

  return Buffer.concat([header, ...dirEntries, ...entries.map((e) => e.png)]);
}

const sizes = [16, 32, 48, 64, 256];
const pngEntries = sizes.map((size) => ({
  size,
  png: encodePng(size, size, renderNiviiIconRgba(size)),
}));

const icon512 = encodePng(512, 512, renderNiviiIconRgba(512));
fs.writeFileSync(path.join(assetsDir, 'nivii.png'), icon512);
fs.writeFileSync(path.join(assetsDir, 'nivii.ico'), buildIcoFromPngs(pngEntries));
console.log('Generated assets/nivii.png (512x512) and assets/nivii.ico');
