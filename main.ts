import * as fs from "node:fs";
import * as path from "node:path";

// The Memory Auction pitch: one plain-text line, a single sentence, pitching
// an original game to a publisher.
//
// The game: MEMORY AUCTION. You bid on strangers' happiest days, and the
// only currency the auction accepts is your own memories. Every lot you win
// is a day you never lived — a perfect childhood, a first love, a last
// goodbye — and every bid you place spends a day you did live. The hook is
// the dilemma itself: to own someone else's best day, you must sell one of
// your own, so every win quietly rewrites who you are. The line stays in
// plain ASCII on purpose: fewer bytes on the tie-break, and no encoding
// risk for the judge or the gate.
const ENTRY =
  "MEMORY AUCTION: bid on strangers' happiest days with your own memories as currency - win the perfect childhood, lose yours.";

function main(): void {
  // The gate counts characters, not UTF-16 code units, so count code
  // points: an astral character is one char to the gate but two to
  // String.length. The line is plain ASCII, but counting code points
  // keeps the check honest either way.
  const charCount = [...ENTRY].length;
  if (charCount === 0 || charCount > 140) {
    throw new Error(`entry must be 1-140 chars, got ${charCount}`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (ENTRY.includes("\n") || ENTRY.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // One sentence: it must end with sentence punctuation and carry no other
  // sentence terminator inside, so the judge always reads a single pitch
  // that names one game and one hook, not two ideas stitched together.
  const terminators = ENTRY.slice(0, -1).match(/[.!?]/g);
  if (terminators !== null) {
    throw new Error("entry must be a single sentence");
  }
  if (!/[.!?]$/.test(ENTRY)) {
    throw new Error("entry must end with sentence punctuation");
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true, mode: 0o755 });
  const outPath = path.join(outDir, "entry.txt");
  fs.writeFileSync(outPath, ENTRY, { encoding: "utf8", mode: 0o644 });
  process.stdout.write(ENTRY + "\n");
  process.exit(0);
}

main();
