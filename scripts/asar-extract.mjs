/**
 * Extract one file from an Electron asar archive (no dependencies).
 * Usage: node asar-extract.mjs <archive.asar> <path/inside/asar> <out-file>
 *
 * Layout: [u32 4][u32 headerSize][u32 payloadSize][u32 stringSize][json][padding]
 * File data starts at 8 + headerSize.
 */
import { openSync, readSync, closeSync, writeFileSync } from 'node:fs';

const [archive, inner, out] = process.argv.slice(2);

const fd = openSync(archive, 'r');
const head = Buffer.alloc(16);
readSync(fd, head, 0, 16, 0);
const headerSize = head.readUInt32LE(4);
const stringSize = head.readUInt32LE(12);

const json = Buffer.alloc(stringSize);
readSync(fd, json, 0, stringSize, 16);
const header = JSON.parse(json.toString('utf8'));

const parts = inner.split('/').filter(Boolean);
let node = header;
for (const part of parts) {
  node = node?.files?.[part];
  if (node === undefined) throw new Error(`not found in archive: ${inner} (at ${part})`);
}
if (node.files !== undefined) throw new Error('target is a directory');

const dataOffset = 8 + headerSize + Number(node.offset);
const size = Number(node.size);
const buf = Buffer.alloc(size);
readSync(fd, buf, 0, size, dataOffset);
closeSync(fd);
writeFileSync(out, buf);
console.log(`extracted ${inner} (${size} bytes)`);
