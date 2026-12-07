import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildShownCode } from './shown-code.mjs';

const root = join(import.meta.dirname, '../..');
const sources = JSON.parse(
  readFileSync(join(import.meta.dirname, 'sources.json'), 'utf8'),
);

const files = {
  'a/first.ts': 'const a = 1;\n\n  // indented\n',
  'b/Second.java': 'class Second {}\n',
};

const fakeRead = (path) => {
  if (!(path in files)) {
    throw Object.assign(new Error('missing'), { code: 'ENOENT' });
  }
  return files[path];
};

const twoFiles = {
  demo: [
    { label: 'browser', language: 'typescript', path: 'a/first.ts' },
    { label: 'server', language: 'java', path: 'b/Second.java' },
  ],
};

test('copies each file unchanged', () => {
  const [first] = buildShownCode(twoFiles, fakeRead).demo;
  assert.equal(first.code, files['a/first.ts']);
  assert.ok(first.code.endsWith('\n'));
});

test('keeps the order and the fields of sources.json', () => {
  const shown = buildShownCode(twoFiles, fakeRead).demo;
  assert.deepEqual(
    shown.map(({ label, language, path }) => ({ label, language, path })),
    twoFiles.demo,
  );
});

test('fails on a missing file, naming the path', () => {
  const broken = {
    demo: [{ label: 'browser', language: 'typescript', path: 'c/gone.ts' }],
  };
  assert.throws(() => buildShownCode(broken, fakeRead), /c\/gone\.ts/);
});

test('every listed path exists in the repository', () => {
  for (const entries of Object.values(sources)) {
    for (const { path } of entries) {
      assert.ok(existsSync(join(root, path)), path);
    }
  }
});
