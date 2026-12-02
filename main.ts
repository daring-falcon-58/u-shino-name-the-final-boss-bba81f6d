/**
 * Name the Final Boss — make.fun entry.
 *
 * Writes one name, a single original name for a video game's final boss,
 * to $MAKEFUN_OUTPUT_DIR/entry.txt (falling back to /output/entry.txt).
 *
 * The name (3 words, 16 characters, 16 bytes, no trailing newline):
 *     The Dead Channel
 *
 * Chosen from 36 candidates scored 0-5 against each of the five published
 * judge criteria in order (see CANDIDATES.md in the work dir): an original
 * boss name of one to three words and nothing else; sounds epic when said
 * aloud; memorable days later; fits a final boss, hinting at scale, power
 * or menace without explaining itself; fresh, not a blend of familiar
 * fantasy or sci-fi name parts. Winner scored 23/25. The other three
 * 23-point names were played against it on the brief's tie-break (most epic
 * when said aloud, strongest final word): The Nothing King was discarded
 * because the live field already holds "King Nothing" (same two content
 * words, reordered); Worldthroat is an invented compound and loses on
 * freshness/memorability to real words; The Dead Air ends on the softer
 * word "Air". No live-judge A/B was run: selection is structured manual
 * scoring against the published brief — stated honestly in README.md, with
 * no judge numbers claimed.
 *
 * Deterministic, stdlib only, no network, no randomness.
 */

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = "The Dead Channel";

// sha256 of ENTRY encoded as UTF-8 (16 bytes, no trailing newline). The
// write-back check below recomputes the digest of the bytes on disk and
// compares it to this value, so even a silent one-byte change fails loudly.
const EXPECTED_SHA256 =
  "bae6e6e41bd9b392999e0521db0df5239cce693fe6e536a6f267a7e554b5aa64";

// The competition gate is 1-60 characters, not only whitespace; the brief
// adds 1-3 words and nothing else. Enforced here at import time so a bad
// edit fails loudly instead of silently writing an entry the grader rejects.
const MAX_CHARS = 60;

function validate(entry: string): void {
  if (!entry || !entry.trim()) {
    throw new Error("entry is empty or only whitespace: gate needs 1-60 characters");
  }
  if (entry.length < 1 || entry.length > MAX_CHARS) {
    throw new Error(`entry is ${entry.length} chars, outside the 1-${MAX_CHARS} gate`);
  }
  const words = entry.trim().split(/\s+/);
  if (words.length < 1 || words.length > 3) {
    throw new Error(`entry is ${words.length} words, brief needs 1-3 words`);
  }
  if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(entry)) {
    throw new Error("entry contains a control character");
  }
}

validate(ENTRY);

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const path = join(outDir, "entry.txt");
  writeFileSync(path, ENTRY, { encoding: "utf-8" });
  const written = readFileSync(path);
  if (!written.equals(Buffer.from(ENTRY, "utf-8"))) {
    throw new Error(`entry.txt at ${path} does not match the entry`);
  }
  // Verify the write: compare the sha256 digest of the bytes on disk
  // against the expected digest, so a partial write, encoding surprise,
  // or one-byte corruption fails loudly instead of submitting a corrupted entry.
  const digest = createHash("sha256").update(written).digest("hex");
  if (digest !== EXPECTED_SHA256) {
    throw new Error(`entry.txt sha256 ${digest} != expected ${EXPECTED_SHA256}`);
  }
}

main();
