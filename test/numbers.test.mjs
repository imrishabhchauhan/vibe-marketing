import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { median, parseCsv, tied, toNumber } from '../skills/vibe-marketing/scripts/numbers.mjs';
import { run, scripts } from './helpers/run.mjs';

const work = mkdtempSync(join(tmpdir(), 'numbers-test-'));
after(() => rmSync(work, { recursive: true, force: true }));
const TABLE = `topic,format,views,comments
list,carousel,"2,100",9
story,text,1700,22
list,carousel,61000,140
story,text,1850,25
opinion,text,1500,12
list,carousel,2300,8
story,text,2000,
story,text,1900,27
story,text,1750,24
`;
const csv = join(work, 'a.csv');
writeFileSync(csv, TABLE);

test('middle values, the lucky post, small groups and mixed causes', async () => {
  const r = await run('numbers.mjs', [csv, '--value', 'views', '--value', 'comments', '--by', 'topic', '--by', 'format']);
  assert.equal(r.code, 0, r.all);
  assert.match(r.stdout, /views: middle value 1,900 \(average .*do not use it/);
  assert.match(r.stdout, /32\.1 times the middle.*61000/);
  assert.match(r.stdout, /list {2}3 posts, .*too few/);
  assert.match(r.stdout, /story {2}5 posts, 1,700 to 2,000\n/);
  assert.match(r.stdout, /1 without a number here/);
  assert.match(r.stdout, /Each topic came with one format only/);
  assert.doesNotMatch(r.stdout, /always change together/);
});

test('two columns that always go together are named', async () => {
  const path = join(work, 'b.csv');
  writeFileSync(
    path,
    TABLE.split('\n')
      .filter((l) => !l.startsWith('opinion'))
      .join('\n'),
  );
  assert.match(
    (await run('numbers.mjs', [path, '--value', 'views', '--by', 'topic', '--by', 'format'])).stdout,
    /topic and format always change together/,
  );
});

test('what cannot be read is exit 2', async () => {
  assert.equal((await run('numbers.mjs', [csv])).code, 2);
  assert.equal((await run('numbers.mjs', [csv, '--value', 'likes'])).code, 2);
  assert.equal((await run('numbers.mjs', [csv, '--value', 'topic'])).code, 2);
  assert.equal((await run('numbers.mjs', [join(work, 'no.csv'), '--value', 'views'])).code, 2);
});

test('numbers as people and exports write them', () => {
  assert.deepEqual(['1,200', '1.200', '3.5%', '2.1K', '1 M', '', 'n/a', '0', '1,234,567', '12,5'].map(toNumber), [
    1200,
    1200,
    3.5,
    2100,
    1e6,
    null,
    null,
    0,
    1234567,
    12.5,
  ]);
  assert.equal(median([5, 1, 3]), 3);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.deepEqual(parseCsv('\uFEFFa;b\r\n"x;1";"say ""hi""\nthere"\r\n'), [{ a: 'x;1', b: 'say "hi"\nthere' }]);
  assert.deepEqual(
    [
      tied(
        [
          { a: 1, b: 1 },
          { a: 1, b: 2 },
          { a: 2, b: 1 },
        ],
        'a',
        'b',
      ),
      tied(
        [
          { a: 1, b: 1 },
          { a: 2, b: 2 },
        ],
        'a',
        'b',
      ),
    ],
    [null, 'both'],
  );
});

// Claude Code opens a skill through a linked folder. The script then ran, printed nothing and ended with 0.
test('numbers.mjs works through a linked folder', () => {
  const link = join(work, 'linked-numbers.mjs');
  symlinkSync(scripts, link, 'junction');
  const { status, stdout, stderr } = spawnSync(process.execPath, [join(link, 'numbers.mjs'), join(work, 'no-such-file')], {
    encoding: 'utf8',
  });
  assert.equal(status, 2);
  assert.match(stdout + stderr, /no-such-file/);
});
