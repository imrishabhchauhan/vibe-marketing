import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { numbersIn, overlap } from '../skills/vibe-marketing/scripts/posts.mjs';
import { run, scripts } from './helpers/run.mjs';

const work = mkdtempSync(join(tmpdir(), 'posts-test-'));
after(() => rmSync(work, { recursive: true, force: true }));
let n = 0;
const file = (text) => {
  const path = join(work, `${(n += 1)}.md`);
  writeFileSync(path, text);
  return path;
};
const STORIES = file(`# Stories

## 2026-11-19 price list
The assistant had write access and changed 40 prices. We had a copy. Lost: three hours.

## 2026-11-21 one week later
9 of 14 people still used it. The 5 who stopped had built it for someone else.
`);
const post = (fields, text) =>
  `---\n${Object.entries({ idea: 'price-list', place: 'linkedin', source: '2026-11-19 price list', minutes: 25, ...fields })
    .filter(([, v]) => v !== null)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')}\n\n${text}\n`;
const LONG =
  'I gave our assistant the right to change prices.\n\nIt changed 40 of them in one go. The copy saved us. We lost 3 hours and learned to let it only suggest.';
const SHORT = 'Let your assistant suggest. Never let it save.\n\n40 wrong prices taught me that.';
const check = (posts, ...args) => run('posts.mjs', [file(posts.join('')), '--json', ...args]);
const rules = (r) => JSON.parse(r.stdout).found.map((f) => f.rule);

test('honest posts pass, and what was not checked is said', async () => {
  const good = [post({}, LONG), post({ place: 'x', minutes: 10 }, SHORT)];
  const r = await check(good, '--stories', STORIES, '--hours', '5');
  assert.equal(r.code, 0, r.all);
  assert.match((await run('posts.mjs', [file(good.join(''))])).stdout, /Nothing found[\s\S]*Not checked: numbers against their source/);
});

test('a number that the source does not hold is found', async () => {
  const r = await check([post({}, `${LONG} It cost 1,200 euros.`)], '--stories', STORIES);
  assert.equal(r.code, 1);
  assert.match(r.stdout, /1200 is not in/);
  // Nine in the text is 9 in the note, and the date of the note is known too.
  const two = await check(
    [post({ source: '2026-11-21 one week later' }, 'Nine of 14 still use it. That was 21 November.')],
    '--stories',
    STORIES,
  );
  assert.equal(two.code, 0, two.all);
});

test('a missing source and one that does not exist are found', async () => {
  assert.deepEqual(rules(await check([post({ source: null }, LONG)])), ['no source']);
  assert.deepEqual(rules(await check([post({ source: 'my head' }, SHORT)], '--stories', STORIES)), ['source not found']);
});

test('copies are found by the first line and by their sentences', async () => {
  const first = LONG.split('\n')[0];
  assert.deepEqual(
    rules(
      await check([
        post({}, LONG),
        post({ place: 'medium' }, `${first}\n\nSomething else follows here, in quite other words than before.`),
      ]),
    ),
    ['same first line'],
  );
  assert.deepEqual(rules(await check([post({}, LONG), post({ place: 'medium' }, `A new start.\n\n${LONG.split('\n\n')[1]}`)])), ['copy']);
  assert.deepEqual(rules(await check([post({ day: 'Mon' }, LONG), post({ place: 'x', day: 'Mon' }, SHORT)])), ['same day']);
});

test('a week that is too full and a post that is too long are found', async () => {
  assert.deepEqual(rules(await check([post({ minutes: 150 }, LONG), post({ place: 'x', minutes: 60 }, SHORT)], '--hours', '5')), [
    'too much work',
  ]);
  assert.deepEqual(rules(await check([post({ minutes: null }, LONG)], '--hours', '5')), ['no minutes']);
  assert.deepEqual(rules(await check([post({ place: 'x' }, 'word '.repeat(60))])), ['too long']);
});

test('a file that cannot be read as posts is exit 2, never a pass', async () => {
  assert.equal((await run('posts.mjs', [file('Just some text.')])).code, 2);
  assert.equal((await run('posts.mjs', [join(work, 'none.md')])).code, 2);
  assert.equal((await check([post({}, LONG)], '--stories', file('no headings'))).code, 2);
});

test('numbers and shared text', () => {
  assert.deepEqual([...numbersIn('1. First\n1,200 and 1.200, 3.5% and three #2027 https://a.b/99')], ['1200', '3.5', '3']);
  assert.equal(overlap('one two three four five', 'one two three four five six'), 1);
  assert.equal(overlap('one two', 'three four'), 0);
});

// Claude Code opens a skill through a linked folder. The script then ran, printed nothing and ended with 0.
test('posts.mjs works through a linked folder', () => {
  const link = join(work, 'linked-posts.mjs');
  symlinkSync(scripts, link, 'junction');
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(link, 'posts.mjs'), join(work, 'no-such-file')], {
    encoding: 'utf8',
  });
  assert.equal(status, 2);
  assert.match(stdout + stderr, /no-such-file/);
});
