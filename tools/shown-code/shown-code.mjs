import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export function buildShownCode(sources, readFile) {
  return Object.fromEntries(
    Object.entries(sources).map(([technique, files]) => [
      technique,
      files.map((file) => ({ ...file, code: read(file.path, readFile) })),
    ]),
  );
}

function read(path, readFile) {
  try {
    return readFile(path);
  } catch (cause) {
    throw new Error(`Cannot read the shown file ${path}`, { cause });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(import.meta.dirname, '../..');
  const target = join(root, 'apps/frontend/src/generated/shown-code');
  const sources = JSON.parse(
    readFileSync(join(import.meta.dirname, 'sources.json'), 'utf8'),
  );
  const shown = buildShownCode(sources, (path) =>
    readFileSync(join(root, path), 'utf8'),
  );
  mkdirSync(target, { recursive: true });
  for (const [technique, files] of Object.entries(shown)) {
    writeFileSync(join(target, `${technique}.json`), JSON.stringify(files));
  }
}
