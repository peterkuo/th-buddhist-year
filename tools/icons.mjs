// Custom minimalist BE/CE calendar-swap icon for th-buddhist-year (#f5f3ec + #d9a441 on #2f5746).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToRoundedBox(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.038;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // Outer minimalist calendar frame
      const frame = Math.abs(distToRoundedBox(u, v, n * 0.5, n * 0.52, n * 0.30, n * 0.28, n * 0.07));
      // Top binding rings & header divider
      const ringL = distToSegment(u, v, n * 0.35, n * 0.17, n * 0.35, n * 0.27);
      const ringR = distToSegment(u, v, n * 0.65, n * 0.17, n * 0.65, n * 0.27);
      const divider = distToSegment(u, v, n * 0.20, n * 0.38, n * 0.80, n * 0.38);
      // Bidirectional swap arrows inside calendar body (top arrow -> right, bottom arrow <- left)
      const topShaft = distToSegment(u, v, n * 0.32, n * 0.51, n * 0.68, n * 0.51);
      const topTip1 = distToSegment(u, v, n * 0.60, n * 0.44, n * 0.68, n * 0.51);
      const topTip2 = distToSegment(u, v, n * 0.60, n * 0.58, n * 0.68, n * 0.51);
      const botShaft = distToSegment(u, v, n * 0.32, n * 0.66, n * 0.68, n * 0.66);
      const botTip1 = distToSegment(u, v, n * 0.40, n * 0.59, n * 0.32, n * 0.66);
      const botTip2 = distToSegment(u, v, n * 0.40, n * 0.73, n * 0.32, n * 0.66);

      const isFrame = Math.min(frame, ringL, ringR, divider) < stroke;
      const isArrow = Math.min(topShaft, topTip1, topTip2, botShaft, botTip1, botTip2) < stroke * 0.92;
      const color = isArrow ? 0xd9a441 : isFrame ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
