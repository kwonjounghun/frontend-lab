// 재현 가능한 LCP 이미지. 단색/저정보량 이미지의 후보 제외를 피한다.
// 실행: node scripts/generate-lcp-fixture.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const width = 900;
const height = 420;
const pixels = Buffer.alloc(height * (1 + width * 3));
let seed = 42;
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const offset = y * (1 + width * 3) + 1 + x * 3;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed >>> 27;
    pixels[offset] = 30 + Math.round(150 * x / width) + noise;
    pixels[offset + 1] = 50 + Math.round(120 * y / height) + noise;
    pixels[offset + 2] = 130 + noise;
  }
}

function chunk(type, data) {
  const payload = Buffer.concat([Buffer.from(type), data]);
  let crc = 0xffffffff;
  for (const byte of payload) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([length, payload, checksum]);
}

const header = Buffer.alloc(13);
header.writeUInt32BE(width);
header.writeUInt32BE(height, 4);
header[8] = 8;
header[9] = 2; // RGB
writeFileSync(new URL('../public/lcp-sample.png', import.meta.url), Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', header),
  chunk('IDAT', deflateSync(pixels)),
  chunk('IEND', Buffer.alloc(0)),
]));
