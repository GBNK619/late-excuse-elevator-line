import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const entryText =
  'The elevator stopped between floors 4 and 5, told me its whole life story, and now I am its emergency contact, so yes, I am late.';

function validateEntryText(text: string): void {
  const characterCount = [...text].length;

  if (characterCount < 1 || characterCount > 160) {
    throw new Error(
      `Entry must be between 1 and 160 characters; got ${characterCount}.`,
    );
  }

  if (text.trim().length === 0) {
    throw new Error('Entry must not consist only of whitespace.');
  }

  const utf8Bytes = Buffer.from(text, 'utf8');
  const roundTripped = utf8Bytes.toString('utf8');

  if (roundTripped !== text) {
    throw new Error('Entry does not survive a UTF-8 round trip unchanged.');
  }

  if (utf8Bytes.length === 0) {
    throw new Error('Entry must encode to at least one UTF-8 byte.');
  }
}

validateEntryText(entryText);

const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ??
  join(dirname(fileURLToPath(import.meta.url)), 'out');

mkdirSync(outputDir, { recursive: true });

const outputPath = join(outputDir, 'entry.txt');

writeFileSync(outputPath, entryText, 'utf8');

const writtenBytes = readFileSync(outputPath);
const expectedBytes = Buffer.from(entryText, 'utf8');

if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    'Written entry.txt is not byte-identical to the intended entry text.',
  );
}

const writtenText = writtenBytes.toString('utf8');

if (writtenText !== entryText) {
  throw new Error('Written entry.txt does not match the intended entry text.');
}

console.log(
  `Wrote ${[...entryText].length} characters to ${outputPath}`,
);
