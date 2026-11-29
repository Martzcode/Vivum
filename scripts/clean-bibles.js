#!/usr/bin/env node
/**
 * Nettoie les textes bibliques embarqués (public/bibles).
 *
 * Idempotent : peut être relancé sans effet une fois les données propres.
 * Chaque fichier garde son format d'origine (compact ou indenté, CRLF ou LF).
 *
 *   node scripts/clean-bibles.js            applique les corrections
 *   node scripts/clean-bibles.js --check    ne modifie rien, échoue s'il reste du travail
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'public', 'bibles');
const CHECK = process.argv.includes('--check');

const squeeze = (t) => t.replace(/ {2,}/g, ' ').trim();

/** Corrections ponctuelles : [version, livre, chapitre, verset, avant, après]. */
const FIXES = [
  ['ls1910', 'john', 9, 7, 'Siloé nom qui', 'Siloé (nom qui'],
  ['ls1910', 'ephesians', 2, 5, 'avec Christ c\'est', 'avec Christ (c\'est'],
  ['ls1910', '2-corinthians', 12, 2, 'troisième ciel si ce fut', 'troisième ciel (si ce fut'],
  ['ls1910', '2-corinthians', 12, 3, 'cet homme si ce fut', 'cet homme (si ce fut'],
  ['rv1909', '1-chronicles', 7, 21, 'Ela0d', 'Elad'],
  ['luther1912', 'judges', 11, 25, ' 518heeft', ''],
];

const CLEANERS = {
  // Paroles rapportées balisées par ‹ › dans l'édition source.
  kjv: (t) => squeeze(t.replace(/[‹›]/g, '')),

  // Marqueurs de numérotation hébraïque ("32:1 ", "1b ") et "{}" résiduels.
  luther1912: (t) =>
    squeeze(
      t
        .replace(/\{\}/g, '')
        .replace(/(^|\s)\d+:\d+(?=\s)/g, '$1')
        .replace(/^\d+[a-z]\s/, ''),
    ),

  // Renvois de numérotation hébraïque/grecque "(H13-1)", notes "{…}".
  rv1909: (t) => squeeze(t.replace(/\(\s*[HG]\d+-\d+\s*\)/g, '').replace(/[{}]/g, '')),

  ls1910: (t) => squeeze(t.replace(/ /g, ' ')),

  // Balises <title> de l'import USFM ; les versets vides (U+200B) sont conservés.
  mg1865: (t) => {
    const cleaned = squeeze(t.replace(/<\/?title\b[^>]*>/g, ' '));
    return cleaned === '' ? t : cleaned;
  },
};

let changed = 0;
const pending = [];

function readChapter(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  const pretty = /^\{\r?\n/.test(raw);
  return { raw, crlf, pretty, data: JSON.parse(raw) };
}

function serialize({ data, crlf, pretty }) {
  let out = JSON.stringify(data, null, pretty ? 2 : undefined);
  if (pretty && crlf) out = out.replace(/\n/g, '\r\n');
  return out;
}

function save(file, doc) {
  const out = serialize(doc);
  if (out === doc.raw) return;
  changed++;
  pending.push(path.relative(ROOT, file));
  if (!CHECK) fs.writeFileSync(file, out, 'utf8');
}

for (const version of Object.keys(CLEANERS)) {
  const clean = CLEANERS[version];
  const vdir = path.join(ROOT, version);
  for (const book of fs.readdirSync(vdir)) {
    for (const f of fs.readdirSync(path.join(vdir, book))) {
      const file = path.join(vdir, book, f);
      const doc = readChapter(file);
      const chapter = doc.data.chapter;
      for (const v of doc.data.verses) {
        v.text = clean(v.text);
        for (const [ver, b, c, n, from, to] of FIXES) {
          if (ver === version && b === book && c === chapter && n === v.verse) {
            v.text = v.text.replace(from, to);
          }
        }
      }
      save(file, doc);
    }
  }
}

// Malachie : la Bible malgache n'a que 3 chapitres (3:19-24 = 4:1-6 ailleurs).
const mal3 = path.join(ROOT, 'mg1865', 'malachi', '3.json');
const mal4 = path.join(ROOT, 'mg1865', 'malachi', '4.json');
if (!fs.existsSync(mal4)) {
  const doc = readChapter(mal3);
  const tail = doc.data.verses.filter((v) => v.verse >= 19);
  if (tail.length === 6) {
    const head = doc.data.verses.filter((v) => v.verse < 19);
    const second = {
      ...doc,
      data: {
        ...doc.data,
        chapter: 4,
        verses: tail.map((v) => ({ ...v, verse: v.verse - 18 })),
      },
    };
    changed++;
    pending.push('mg1865/malachi/4.json (nouveau)');
    if (!CHECK) {
      fs.writeFileSync(mal4, serialize(second), 'utf8');
      doc.data.verses = head;
      save(mal3, doc);
    }
  }
}

console.log(
  `${CHECK ? 'À corriger' : 'Corrigé'} : ${changed} fichier(s)` +
    (pending.length ? `\n  ${pending.slice(0, 15).join('\n  ')}${pending.length > 15 ? '\n  …' : ''}` : ''),
);
if (CHECK && changed > 0) process.exit(1);
