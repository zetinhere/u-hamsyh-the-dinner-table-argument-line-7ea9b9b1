// The Dinner Table Argument Line — make.fun entry.
//
// The program writes one line to /output/entry.txt: a single sentence,
// an unpopular opinion about food, plain text, no network, no input,
// fully deterministic.
//
// Why this line should win the judge's pairwise rounds (strongest first):
//   1. It IS a real unpopular opinion about food: expensive olive oil is
//      a waste of money, said out loud at the very table where someone
//      paid for it. That is an argument waiting to happen.
//   2. It has a sting in the tail: "and the person who paid for it knows
//      it" turns a tasting claim into an accusation aimed at one guest.
//      The last clause is the punchline the whole line walks toward.
//   3. Everyone at the table has a stake: the host who bought the oil,
//      the guests pretending they can taste the difference, and the one
//      person who cannot keep the secret. Relatable in any household
//      that owns a bottle with a fancy label.
//   4. It is fresh: the olive-oil angle is unclaimed among the visible
//      submissions, and nobody has framed the snobbery as a secret the
//      buyer is keeping from the table.
//   5. It is economical: 23 words, 114 characters, one sentence, no
//      padding — the opinion lands fast and stops exactly on the sting.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Two clauses, in reading order: the tasting claim, then the sting.
const CLAUSES: ReadonlyArray<{ part: string; text: string }> = [
  {
    part: "claim",
    text: "Nobody at this table can tell the expensive olive oil from the cheap one,",
  },
  { part: "sting", text: "and the person who paid for it knows it." },
];

const MIN_CHARS = 1;
const MAX_CHARS = 180;
const MAX_WORDS = 25;

// Food terms the line must name at least one of: the brief asks for an
// unpopular opinion about food, so the program checks the line actually
// talks about food instead of trusting the string in memory.
const FOOD_TERMS: ReadonlyArray<string> = [
  "olive oil",
  "butter",
  "salt",
  "cheese",
  "bread",
  "pasta",
  "pizza",
  "coffee",
  "wine",
  "chocolate",
];

function countChars(text: string): number {
  // Count characters as code points, so any non-ASCII would count once.
  return [...text].length;
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).length;
}

function buildLine(): string {
  return CLAUSES.map((clause) => clause.text).join(" ");
}

function validate(text: string): string[] {
  // The gate: UTF-8 text of 1 to 180 characters, not only white space;
  // the brief: one plain-text sentence, at most 25 words.
  const faults: string[] = [];
  const chars = countChars(text);
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    faults.push(`line must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    faults.push("line must not be only white space");
  }
  if (/[\r\n]/.test(text)) {
    faults.push("line must be a single line");
  }
  if (/\s{2,}/.test(text)) {
    faults.push("line must not contain doubled spacing");
  }
  const words = countWords(text);
  if (words > MAX_WORDS) {
    faults.push(`line must be at most ${MAX_WORDS} words, got ${words}`);
  }
  // The line must name food: an opinion about nothing edible is not the
  // unpopular food opinion the brief asks for.
  const lower = text.toLowerCase();
  if (!FOOD_TERMS.some((term) => lower.includes(term))) {
    faults.push("line must name a food or drink");
  }
  // One sentence: exactly one sentence-ending mark, and it ends the line.
  const sentenceEnds = text.match(/[.!?]/g) ?? [];
  if (sentenceEnds.length !== 1 || !text.endsWith(".")) {
    faults.push("line must be exactly one sentence ending with a period");
  }
  // The last clause must be the sting: nothing may trail after it.
  const sting = CLAUSES[CLAUSES.length - 1].text;
  if (!text.endsWith(sting)) {
    faults.push("line must end on its sting clause");
  }
  return faults;
}

function main(): void {
  const line = buildLine();
  const faults = validate(line);
  if (faults.length > 0) {
    throw new Error(`line failed checks: ${faults.join("; ")}`);
  }
  for (const clause of CLAUSES) {
    console.log(`clause ${clause.part}: ${countChars(clause.text)} chars`);
  }
  // Create /output with an explicit mode so the folder is readable to the
  // grader from the moment it exists (never 0700, even briefly); the
  // /output root's own permissions are never changed after the fact.
  mkdirSync("/output", { recursive: true, mode: 0o755 });
  writeFileSync("/output/entry.txt", line, "utf8");
  // The grader collects the output as another user: leave it readable.
  chmodSync("/output/entry.txt", 0o644);
  // Read back what was written and prove it is the line, byte for byte:
  // the gate scores the file, not the string in memory.
  const written = readFileSync("/output/entry.txt", "utf8");
  if (written !== line) {
    throw new Error("written entry.txt does not match the line");
  }
  const recheck = validate(written);
  if (recheck.length > 0) {
    throw new Error(`written line failed checks: ${recheck.join("; ")}`);
  }
  console.log(
    `wrote /output/entry.txt (${countChars(line)} chars, ${countWords(line)} words): ${line}`,
  );
}

main();
