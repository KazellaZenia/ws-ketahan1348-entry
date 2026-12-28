// Whitespace Squeezer: collapse every run of spaces/tabs to one space,
// trim blanks at line starts/ends, keep every LF exactly as read.
// One pass over the input bytes; only space (32), tab (9) and LF (10)
// are special, every other byte is copied unchanged.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const names = readdirSync("/input");
let name = names[0];
for (let i = 0; i < names.length; i++) {
  if (names[i].endsWith(".in")) { name = names[i]; break; }
}
const input = readFileSync("/input/" + name);
const output = Buffer.allocUnsafe(input.length);
let o = 0;
// state: 0 = at line start (nothing but blanks seen), 1 = inside content,
// 2 = blank run after content (emit one space if more content follows).
let state = 0;
for (let i = 0, n = input.length; i < n; i++) {
  const b = input[i];
  if (b > 32) {
    if (state === 2) output[o++] = 32;
    state = 1;
    output[o++] = b;
  } else if (b === 32 || b === 9) {
    if (state === 1) state = 2;
  } else if (b === 10) {
    state = 0;
    output[o++] = 10;
  } else {
    // Other control bytes (VT, FF, ...) are ordinary content.
    if (state === 2) output[o++] = 32;
    state = 1;
    output[o++] = b;
  }
}
const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
try {
  writeFileSync("/output/" + outName, output.subarray(0, o));
} catch {
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/" + outName, output.subarray(0, o));
}
