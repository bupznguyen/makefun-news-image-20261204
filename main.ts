// Entry for the 4 December 2026 one-day news image contest.
//
// The picture is a front page for Friday 4 December 2026. It carries five
// stories from that day: a shopping centre in Kyiv hit in an overnight
// strike, Nvidia AI chips reaching China through smuggled routes, the UAE
// leaving the four-nation group mediating in Sudan, an earthquake in
// Turkey, and oil prices sliding. The artwork itself lives in entry.png
// beside this file; this program only delivers it to the output folder,
// byte for byte, and proves the copy is exact.

import { createHash } from "node:crypto";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.png");

function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

let input;
try {
  input = readFileSync(sourcePath);
} catch (err) {
  console.error(`cannot read ${sourcePath}: ${err.message}`);
  process.exit(1);
}

if (input.length === 0) {
  console.error("entry.png is empty, refusing to copy it");
  process.exit(1);
}

const MAX_BYTES = 1048576; // contest cap: the image must be at most 1 MiB
if (input.length > MAX_BYTES) {
  console.error(
    `entry.png is ${input.length} bytes, over the ${MAX_BYTES}-byte limit`,
  );
  process.exit(1);
}

const inputHash = sha256(input);

try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, input);
  chmodSync(outPath, 0o644);
} catch (err) {
  console.error(`cannot write ${outPath}: ${err.message}`);
  process.exit(1);
}

const writtenHash = sha256(readFileSync(outPath));

if (writtenHash !== inputHash) {
  console.error(
    `output mismatch: wrote ${writtenHash} but input was ${inputHash}`,
  );
  process.exit(1);
}

console.log(`wrote ${outPath} (${input.length} bytes, sha256 ${writtenHash})`);
