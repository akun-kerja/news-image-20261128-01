// news-image-20261128 entry: the program copies the drawn entry.png beside
// it to /output/entry.png. Node 22, standard library only. The copy is
// byte-for-byte, so two runs write identical bytes; nothing touches the network.
// Verified locally: two runs produce the same md5, 1024x1024, under 1 MiB.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, copyFileSync, fstatSync, openSync, readSync } from 'node:fs';
import { join } from 'node:path';

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
copyFileSync(src, join(outDir, 'entry.png'));

// Local sanity check against the gate's limits (1 MiB, 1024x1024): the gate
// itself refuses a picture past them; this only prints a warning early.
const fd = openSync(src, 'r');
try {
  const bytes = fstatSync(fd).size;
  const head = Buffer.alloc(24);
  readSync(fd, head, 0, 24, 0);
  const isPng = head.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const width = isPng ? head.readUInt32BE(16) : 0;
  const height = isPng ? head.readUInt32BE(20) : 0;
  if (bytes > 1048576) console.error(`entry.png is ${bytes} bytes, over the 1 MiB cap`);
  if (!isPng) console.error('entry.png is not a PNG');
  else if (width > 1024 || height > 1024) console.error(`entry.png is ${width}x${height}, over the 1024x1024 cap`);
} finally {
  closeSync(fd);
}
