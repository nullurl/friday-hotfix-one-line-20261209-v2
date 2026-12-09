// Friday 5 PM Hotfix: the sharpest one-line commit message.
//
// The program writes exactly one commit subject line for a Friday 5 PM
// production hotfix to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
// The line names what broke (checkout) and that it is fixed (revert the
// deploy that broke it), in the fewest hard words, with the wit drawn
// from the hour itself: a deploy pushed at 5 PM on a Friday.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MESSAGE = "fix: revert the Friday 5pm deploy that broke checkout";

const MAX_CHARS = 100;

function fail(reason: string): never {
  console.error(`gate: ${reason}`);
  process.exit(1);
}

function checkLine(line: string): void {
  const chars = Array.from(line);
  if (line.trim().length === 0) {
    fail("entry is empty or only whitespace");
  }
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    fail(`entry is ${chars.length} characters, must be 1-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be exactly one line");
  }
  if (line.includes("!")) {
    fail("entry must not use exclamation marks");
  }
}

function main(): void {
  checkLine(MESSAGE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });

  const target = join(outDir, "entry.txt");
  writeFileSync(target, MESSAGE + "\n", { encoding: "utf8", mode: 0o644 });
  // writeFileSync's mode is masked by the process umask, so force 0644.
  chmodSync(target, 0o644);

  const written = readFileSync(target, "utf8");
  if (written !== MESSAGE + "\n") {
    fail("write-back check failed: entry.txt does not match the message");
  }
  if (Array.from(written.trim()).length > MAX_CHARS) {
    fail("write-back check failed: entry exceeds the character limit");
  }

  console.log(`wrote ${target} (${Array.from(MESSAGE).length} chars)`);
}

main();
