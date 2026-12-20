// The Funniest One-Line Text From Your Alarm Clock After the Fifth Snooze
// One line, texted by an alarm clock that has finally given up on its owner.
// Method: draft candidates across five idea families, score each on the
// judge's five axes, run a pairwise tournament among the leaders, then
// compress the winner three ways and keep the tightest version whose
// final-clause twist still lands. Deterministic: no randomness, no clock
// reads, no network; the only I/O is writing the finished line.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Output contract: one file holding the winning line. Naming it once here
// keeps both write branches (the /output mount and the local fallback)
// in lockstep, so the filename can never drift between them.
const OUTPUT_FILENAME = "entry.txt";

// Length gate for the entry: a texted one-liner must stay under 140
// characters, so 139 is the longest line any candidate or the final
// compression may reach. Every length check below reads this constant
// instead of restating the number, keeping the gate consistent.
const MAX_LINE_LENGTH = 139;

type Scores = {
  onTopic: number; // unmistakably a clock texting after the fifth snooze
  funniness: number; // genuinely funny, not a mild wake-up recognition
  specificity: number; // a real morning detail, not a generic joke
  relatability: number; // a moment the owner recognizes as true
  alarmVoice: number; // sounds like the clock itself, judging its owner
};

type Candidate = {
  family: string;
  line: string;
  scores: Scores;
};

// Idea families:
//  A "resignation"  - the clock quits and hands authority to the bedding
//  B "courtroom"    - five snoozes become evidence, the clock delivers a verdict
//  C "breakup"      - the clock ends the relationship over repeated rejection
//  D "last-night"   - promises made at bedtime are read back as charges
//  E "workplace"    - HR language: warnings, performance reviews, termination
const CANDIDATES: Candidate[] = [
  { family: "resignation", line: "It is 6:47 and that was the fifth snooze, so I resign: your blanket runs this house now, and it just promoted the pillow.", scores: { onTopic: 10, funniness: 10, specificity: 9, relatability: 9, alarmVoice: 10 } },
  { family: "resignation", line: "6:47, fifth snooze: I quit. The blanket has custody now, and I am telling your 7 a.m. meeting everything.", scores: { onTopic: 10, funniness: 9, specificity: 9, relatability: 9, alarmVoice: 9 } },
  { family: "resignation", line: "Five snoozes at 6:47. I hereby resign and leave you to the cold floor, which has been waiting to meet you.", scores: { onTopic: 10, funniness: 8, specificity: 9, relatability: 8, alarmVoice: 9 } },
  { family: "resignation", line: "6:47. Snooze five. Consider this my resignation letter; the snooze button can sign it for me.", scores: { onTopic: 10, funniness: 8, specificity: 7, relatability: 8, alarmVoice: 9 } },
  { family: "resignation", line: "After five snoozes I am retiring at 6:47, effective immediately, with no pension and many regrets.", scores: { onTopic: 9, funniness: 7, specificity: 6, relatability: 7, alarmVoice: 8 } },
  { family: "courtroom", line: "6:47. The court finds you guilty of five snoozes; sentence: one cold floor and a meeting you will miss.", scores: { onTopic: 10, funniness: 8, specificity: 9, relatability: 8, alarmVoice: 8 } },
  { family: "courtroom", line: "Fifth snooze entered into evidence at 6:47. The blanket pleads not guilty and somehow wins.", scores: { onTopic: 9, funniness: 8, specificity: 8, relatability: 8, alarmVoice: 8 } },
  { family: "courtroom", line: "Objection overruled. That was snooze five, it is 6:47, and your pillow is not a character witness.", scores: { onTopic: 9, funniness: 9, specificity: 7, relatability: 8, alarmVoice: 8 } },
  { family: "courtroom", line: "6:47, snooze five: I have reviewed the footage and you never even opened both eyes.", scores: { onTopic: 9, funniness: 8, specificity: 8, relatability: 9, alarmVoice: 9 } },
  { family: "breakup", line: "6:47. Five snoozes is not a relationship, it is you swiping left on consciousness five times.", scores: { onTopic: 9, funniness: 9, specificity: 7, relatability: 8, alarmVoice: 8 } },
  { family: "breakup", line: "We need to talk. It is 6:47, you snoozed me five times, and the blanket always gets chosen.", scores: { onTopic: 10, funniness: 8, specificity: 8, relatability: 9, alarmVoice: 9 } },
  { family: "breakup", line: "Fifth snooze at 6:47. I am not mad, I am just moving in with someone who owns a coffee maker.", scores: { onTopic: 9, funniness: 8, specificity: 7, relatability: 7, alarmVoice: 8 } },
  { family: "breakup", line: "6:47, snooze five: keep the blanket. It clearly makes you happier than being employed.", scores: { onTopic: 10, funniness: 9, specificity: 8, relatability: 9, alarmVoice: 9 } },
  { family: "last-night", line: "Last night you set me for 6:00 like a person with plans. It is 6:47 and snooze five just happened.", scores: { onTopic: 10, funniness: 8, specificity: 9, relatability: 10, alarmVoice: 9 } },
  { family: "last-night", line: "6:47, fifth snooze. Should I tell last-night you, the one who promised a sunrise run, or will you?", scores: { onTopic: 10, funniness: 9, specificity: 9, relatability: 9, alarmVoice: 9 } },
  { family: "last-night", line: "You promised 6:00, a shower, and a new life. Snooze five at 6:47 was not in the brochure.", scores: { onTopic: 9, funniness: 8, specificity: 9, relatability: 9, alarmVoice: 8 } },
  { family: "last-night", line: "6:47. Five snoozes. The person who set me last night would be so disappointed in both of us.", scores: { onTopic: 10, funniness: 8, specificity: 7, relatability: 9, alarmVoice: 9 } },
  { family: "workplace", line: "6:47, snooze five: this is your final written warning, and HR is a pillow with no backbone.", scores: { onTopic: 10, funniness: 9, specificity: 7, relatability: 8, alarmVoice: 8 } },
  { family: "workplace", line: "Performance review, 6:47: five snoozes, zero verticality, one meeting quietly expiring at 7.", scores: { onTopic: 9, funniness: 8, specificity: 9, relatability: 8, alarmVoice: 8 } },
  { family: "workplace", line: "Snooze five at 6:47. I have escalated this to the sun, who asked not to be involved.", scores: { onTopic: 9, funniness: 8, specificity: 6, relatability: 7, alarmVoice: 9 } },
  { family: "workplace", line: "6:47. After five snoozes I am outsourcing wake-ups to your bladder, effective in about four minutes.", scores: { onTopic: 10, funniness: 9, specificity: 8, relatability: 9, alarmVoice: 9 } },
  { family: "resignation", line: "6:47, fifth snooze: I resign. Tell the cold floor I tried; it never believed in you anyway.", scores: { onTopic: 10, funniness: 8, specificity: 9, relatability: 8, alarmVoice: 9 } },
];

// Weighted total mirrors the judge's stated order: on-topic first, then
// funniness, then specificity and relatability, with alarm voice supporting.
function total(c: Candidate): number {
  const s = c.scores;
  return s.onTopic * 4 + s.funniness * 4 + s.specificity * 3 + s.relatability * 2 + s.alarmVoice * 2;
}

// Pairwise verdict: weighted total first, then the judge's own priority
// order as tiebreaks, then the shorter line (a text should read fast).
function beats(a: Candidate, b: Candidate): boolean {
  if (total(a) !== total(b)) return total(a) > total(b);
  if (a.scores.onTopic !== b.scores.onTopic) return a.scores.onTopic > b.scores.onTopic;
  if (a.scores.funniness !== b.scores.funniness) return a.scores.funniness > b.scores.funniness;
  if (a.scores.specificity !== b.scores.specificity) return a.scores.specificity > b.scores.specificity;
  if (a.scores.relatability !== b.scores.relatability) return a.scores.relatability > b.scores.relatability;
  if (a.scores.alarmVoice !== b.scores.alarmVoice) return a.scores.alarmVoice > b.scores.alarmVoice;
  return a.line.length < b.line.length;
}

// Tournament: rank everyone, then the top six play a round-robin and the
// candidate with the most head-to-head wins takes the entry slot.
function pickWinner(candidates: Candidate[]): Candidate {
  const ranked = [...candidates].sort((a, b) => (beats(a, b) ? -1 : beats(b, a) ? 1 : 0));
  const finalists = ranked.slice(0, 6);
  let best = finalists[0];
  let bestWins = -1;
  for (const c of finalists) {
    const wins = finalists.filter((other) => other !== c && beats(c, other)).length;
    if (wins > bestWins) {
      best = c;
      bestWins = wins;
    }
  }
  return best;
}

// Three compressions of the winner. Each cut removes setup words only:
// the time anchor (6:47), the fifth snooze, the resignation, the blanket
// taking over, and the last-clause twist (the promoted pillow) all survive.
const COMPRESSIONS: string[] = [
  "6:47, fifth snooze, so I resign: your blanket runs this house now, and it just promoted the pillow.",
  "6:47. Fifth snooze. I resign: your blanket runs this house now, and it just promoted the pillow.",
  "6:47. Fifth snooze. I resign—your blanket runs this house now, and it just promoted the pillow.",
];

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(`assertion failed: ${message}`);
}

function main(): string {
  assert(CANDIDATES.length >= 20, "at least twenty candidates drafted");
  const families = new Set(CANDIDATES.map((c) => c.family));
  assert(families.size >= 4, "at least four idea families explored");
  for (const c of CANDIDATES) {
    assert(c.line.length >= 1 && c.line.length <= MAX_LINE_LENGTH, "every candidate fits the gate");
    assert(!c.line.includes("\n"), "every candidate is a single line");
  }
  // Compressions are real output candidates too, so they must clear the
  // same gate before the tightest one is picked as the final line.
  for (const line of COMPRESSIONS) {
    assert(line.length >= 1 && line.length <= MAX_LINE_LENGTH, "every compression fits the gate");
    assert(!line.includes("\n"), "every compression is a single line");
  }

  const winner = pickWinner(CANDIDATES);
  assert(winner.family === "resignation", "the resigning clock wins the tournament");

  assert(COMPRESSIONS.length === 3, "exactly three compressions tried");
  for (let i = 1; i < COMPRESSIONS.length; i++) {
    assert(COMPRESSIONS[i].length < COMPRESSIONS[i - 1].length, "each compression is tighter");
  }
  const finalLine = COMPRESSIONS[COMPRESSIONS.length - 1];
  assert(finalLine.length >= 75 && finalLine.length <= 110, "final line in the target band");
  assert(finalLine.length <= 139, "final line under the 140-character gate");
  assert(finalLine.includes("6:47"), "concrete time anchor kept");
  assert(finalLine.toLowerCase().includes("fifth snooze"), "fifth snooze kept");
  assert(finalLine.toLowerCase().includes("resign"), "the clock resigns");
  assert(finalLine.includes("blanket"), "concrete morning detail kept");
  assert(finalLine.endsWith("promoted the pillow."), "twist lands in the last clause");
  assert(!finalLine.includes("\n"), "final line is one line");

  // Determinism: rerunning the whole selection yields the identical line.
  const again = pickWinner(CANDIDATES);
  assert(again.line === winner.line, "tournament is deterministic");
  assert(COMPRESSIONS[COMPRESSIONS.length - 1] === finalLine, "compression is deterministic");

  return finalLine;
}

const entry = main();

try {
  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", OUTPUT_FILENAME), entry + "\n", "utf8");
} catch {
  mkdirSync("output", { recursive: true });
  writeFileSync(join("output", OUTPUT_FILENAME), entry + "\n", "utf8");
}

console.log(entry);
