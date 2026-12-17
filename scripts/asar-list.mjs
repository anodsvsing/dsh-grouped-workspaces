/**
 * List files inside an Electron asar archive, optionally filtered by regex.
 * Usage: node asar-list.mjs <archive.asar> [regex]
 */
import { openSync, readSync, closeSync } from 'node:fs';

const [archive, pattern] = process.argv.slice(2);
const re = pattern === undefined ? undefined : new RegExp(pattern);

const fd = openSync(archive, 'r');
const head = Buffer.alloc(16);
readSync(fd, head, 0, 16, 0);
const stringSize = head.readUInt32LE(12);
const json = Buffer.alloc(stringSize);
readSync(fd, json, 0, stringSize, 16);
closeSync(fd);
const header = JSON.parse(json.toString('utf8'));

const out = [];
function walk(node, prefix) {
  if (node.files !== undefined) {
    for (const [name, child] of Object.entries(node.files)) walk(child, prefix === '' ? name : `${prefix}/${name}`);
  } else {
    const path = `${prefix}`;
    if (re === undefined || re.test(path)) out.push(path);
  }
}
walk(header, '');
console.log(out.join('\n'));
