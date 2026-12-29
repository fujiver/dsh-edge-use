import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Windows checkouts can use CRLF; normalize so the generated artifact stays
// byte-identical across platforms.
const readText = async (path) => (await readFile(path, 'utf8')).replace(/\r\n/g, '\n');

export async function buildClientText() {
  const contract = (await readText('src/settings-contract.js')).replace(/^export /gm, '');
  const layout = (await readText('src/settings-layout.js')).replace(/^export /gm, '');
  const mention = (await readText('src/mention.js')).replace(/^export /gm, '');
  const version = JSON.parse(await readText('package.json')).version;
  const client = await readText('src/settings-client.js');
  return `window.__ModuleLoader__.load({ id: 'dsh-edge-use', factory: (require) => { const module = { exports: {} };\n${contract}\n${layout}\n${mention}\nconst packageVersion = ${JSON.stringify(version)};\n${client}\nreturn module.exports; } });\n`;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const output = await buildClientText();
  if (process.argv.includes('--check')) {
    let current = '';
    try {
      current = await readText('src/client.js');
    } catch {}
    if (current !== output) {
      console.error('src/client.js is out of date; run `node scripts/build-client.mjs` and commit the result.');
      process.exitCode = 1;
    }
  } else {
    await writeFile('src/client.js', output);
  }
}
