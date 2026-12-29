import { cp, mkdir, copyFile, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative, sep } from 'node:path';
import { zipSync } from 'fflate';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
await rm('dist/extension', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('extension', 'dist/extension', { recursive: true });
// The extension zip is a distributed copy, so carry the docs and licence notices with it.
for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md', 'PRIVACY.md']) {
  await copyFile(file, `dist/extension/${file}`);
}

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(full));
    else if (entry.isFile()) files.push(full);
  }
  return files;
}

const entries = {};
for (const file of await collect('dist/extension')) {
  const name = `dsh-edge-use/${relative('dist/extension', file).split(sep).join('/')}`;
  entries[name] = await readFile(file);
}
const bytes = zipSync(entries, { level: 9 });
const archive = `dsh-edge-use-${pkg.version}.zip`;
await rm(`dist/${archive}`, { force: true });
await writeFile(`dist/${archive}`, bytes);
await writeFile(`dist/${archive}.sha256`, `${createHash('sha256').update(bytes).digest('hex')}  ${archive}\n`);
console.log(`dist/${archive}`);
