// Normalises the poem data in data/poets/*.json and rebuilds data/index.json.
//
//   node tools/build-data.mjs
//
// Run it after adding or editing poems. It is idempotent: running it twice
// changes nothing the second time. It prints any characters left in the
// poems that the game's on-screen Kurdish keyboard cannot type (the game
// skips those automatically, but they are worth fixing in the data).

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const POETS_DIR = join(ROOT, "data", "poets");
const INDEX_FILE = join(ROOT, "data", "index.json");

// Shorter poems are dropped: they make for a game that ends in seconds.
const MIN_LENGTH = 40;

// Left in some poems by an earlier clean-up pass in place of Arabic text.
const ARABIC_PLACEHOLDER =
  "\u0626\u06d5\u0645 \u062a\u06ce\u06a9\u06d5\u0633\u062a\u06d5 \u0639\u06d5\u0631\u06d5\u0628\u06cc \u062a\u06ce\u062f\u0627\u06cc\u06d5 " +
  "\u0646\u0627\u062a\u0648\u0627\u0646\u06cc \u0626\u06d5\u0645 \u0686\u0627\u0644\u0627\u06a9\u06cc\u06cc\u06d5\u06cc \u067e\u06ce\u0648\u06d5 " +
  "\u0626\u06d5\u0646\u062c\u0627\u0645 \u0628\u062f\u06d5\u06cc\u062a \u0628\u0628\u0648\u0631\u06d5!";

// The same message, for English text.
const ENGLISH_PLACEHOLDER = ARABIC_PLACEHOLDER.replace(
  "\u0639\u06d5\u0631\u06d5\u0628\u06cc",
  "\u0626\u06CE\u0646\u06AF\u0644\u06CC\u0632\u06CC"
);

// Characters a Central Kurdish keyboard does not produce, mapped to the
// character it does. Written as escapes because many look identical.
const CHAR_MAP = {
  "\u06BE": "\u0647", // heh doachashmee -> heh
  "\u0643": "\u06A9", // Arabic kaf -> keheh
  "\u064A": "\u06CC", // Arabic yeh -> Farsi yeh
  "\u0649": "\u06CC", // alef maksura -> Farsi yeh
  "\u06CD": "\u06CC", // yeh with tail -> Farsi yeh
  "\u06C0": "\u06D5", // heh with yeh above -> ae
  "\u0629": "\u06D5", // teh marbuta -> ae
  "\u06C7": "\u0648", // u -> waw
  "\u06C8": "\u0648", // yu -> waw
  "\u06CB": "\u0648", // ve -> waw
  "\u0676": "\u0648", // high hamza waw -> waw
  "\u06CA": "\u0648\u0648", // waw with two dots -> double waw
  "\u0672": "\u0627", // alef with wavy hamza -> alef
  "\u0637": "\u062A", // tah -> teh
  "\u0630": "\u0632", // thal -> zain
  "\u06F0": "\u0660", "\u06F1": "\u0661", "\u06F2": "\u0662", "\u06F3": "\u0663", "\u06F4": "\u0664",
  "\u06F5": "\u0665", "\u06F6": "\u0666", "\u06F7": "\u0667", "\u06F8": "\u0668", "\u06F9": "\u0669",
  ",": "\u060C", // comma -> Arabic comma
  ";": "\u061B", // semicolon -> Arabic semicolon
  "\u2026": "...",
  "\u2013": "-", "\u2014": "-",
  "\u066D": "*",
  "\u201C": "\"", "\u201D": "\"", "\u2033": "\"", "\u2018": "'", "\u2019": "'",
};
const CHAR_MAP_RE = new RegExp(
  "[" + Object.keys(CHAR_MAP).map((c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")).join("") + "]",
  "g"
);

// Invisible marks, tatweel, Arabic diacritics, Unicode specials, bullets.
const STRIP_RE = /[\u200D\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u0640\u064B-\u065F\u0670\uFFF0-\uFFFF\u2022\u060D]/g;
const PRESENTATION_FORMS_RE = /[\uFB50-\uFDFF\uFE70-\uFEFC]/g;
const ZWNJ = "\u200C";

export function normalizeText(input) {
  let s = input.replaceAll(ARABIC_PLACEHOLDER, " ").replaceAll(ENGLISH_PLACEHOLDER, " ");
  s = s.replace(PRESENTATION_FORMS_RE, (c) => c.normalize("NFKC"));
  s = s.replace(STRIP_RE, "");
  s = s.replace(CHAR_MAP_RE, (c) => CHAR_MAP[c]);
  // Old spelling: heh + ZWNJ stands for the vowel ae (U+06D5).
  s = s.replace(/\u0647\u200C+/g, "\u06D5");
  // Remaining ZWNJ: one at most, and never next to a space.
  s = s.replace(/\u200C+/g, ZWNJ);
  s = s.replace(/\s+\u200C|\u200C(?=\s)/g, "");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/^\u200C|\u200C$/g, "");
  return s;
}

function firstWords(text, n) {
  const words = text.split(" ");
  return words.slice(0, n).join(" ").replace(/[\u060C\u061B.:]+$/, "") + (words.length > n ? "\u2026" : "");
}

function normalizeTitle(input) {
  // Titles in the source start with their number ("12. ") or a stray space.
  return normalizeText(input).replace(/^[0-9\u0660-\u0669]+\.\s*/, "").trim();
}

export function normalizePoet(poet) {
  const books = [];
  for (const book of poet.books) {
    const poems = [];
    for (const poem of book.poems) {
      const text = normalizeText(poem.text);
      if (text.length < MIN_LENGTH) continue;
      // No title (or only a placeholder): name the poem by its first words.
      const title = normalizeTitle(poem.title) || firstWords(text, 5);
      poems.push({ title, text });
    }
    if (poems.length) books.push({ name: normalizeText(book.name), poems });
  }
  return { name: normalizeText(poet.name), books };
}

// Every character the on-screen keyboard can type (keep in step with
// LAYOUT in js/app.js).
const TYPABLE = new Set(
  "`~!@#$^&*()-_=+[]'\":./ " +
  "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669\u066A" +
  "\u0642\u0648\u06D5\u0631\u0695\u062A\u06CC\u06CE\u0626\u062D\u0639\u06C6\u067E" +
  "\u0627\u0633\u0634\u062F\u0641\u06AF\u063A\u0647\u0698\u06A9\u0644\u06B5\u061B" +
  "\u0632\u062E\u062C\u0686\u06A4\u0628\u0646\u0645\u060C\u061F<>" + ZWNJ
);

function main() {
  const files = readdirSync(POETS_DIR).filter((f) => f.endsWith(".json")).sort();
  const index = [];
  const leftover = new Map();
  let total = 0;

  for (const file of files) {
    const path = join(POETS_DIR, file);
    const poet = normalizePoet(JSON.parse(readFileSync(path, "utf8")));
    const count = poet.books.reduce((n, b) => n + b.poems.length, 0);
    if (!count) {
      console.warn(`${file}: no poems left; delete it (it is left out of the index)`);
      continue;
    }
    writeFileSync(path, JSON.stringify(poet) + "\n");
    index.push({ name: poet.name, file, count });
    total += count;
    for (const book of poet.books)
      for (const poem of book.poems)
        for (const ch of poem.text)
          if (!TYPABLE.has(ch)) leftover.set(ch, (leftover.get(ch) || 0) + 1);
  }

  index.sort((a, b) => a.name.localeCompare(b.name, "ckb"));
  writeFileSync(INDEX_FILE, JSON.stringify(index, null, 1) + "\n");
  console.log(`${index.length} poets, ${total} poems written to data/`);

  if (leftover.size) {
    console.log("Characters the keyboard cannot type (the game skips them):");
    [...leftover].sort((a, b) => b[1] - a[1]).forEach(([ch, n]) =>
      console.log(`  U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")} x${n}`));
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
