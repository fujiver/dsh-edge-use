import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import assert from 'node:assert/strict';
import { findConflictMarkers } from './conflict-markers.mjs';
import { buildClientText } from './build-client.mjs';

const BUILD_DIRECTORIES = new Set(['node_modules', 'dist', 'lib', '.git', '.pnpm-store']);

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (BUILD_DIRECTORIES.has(entry.name)) continue;
      files.push(...await collect(join(directory, entry.name)));
    } else if (entry.isFile()) files.push(join(directory, entry.name));
  }
  return files;
}

const root = process.cwd();
let conflicts = 0;
for (const file of await collect(root)) {
  const bytes = await readFile(file);
  if (bytes.includes(0)) continue;
  for (const marker of findConflictMarkers(bytes.toString('utf8'))) {
    const name = relative(root, file).split(sep).join('/');
    console.error(`${name}:${marker.line} 出现合并冲突标记（${marker.text}）`);
    conflicts += 1;
  }
}
assert.equal(conflicts, 0, `发现 ${conflicts} 处合并冲突标记`);

const expectedClient = await buildClientText();
const currentClient = (await readFile('src/client.js', 'utf8')).replace(/\r\n/g, '\n');
assert.equal(currentClient, expectedClient, 'src/client.js 必须是最新构建结果；运行 node scripts/build-client.mjs');

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const manifest = JSON.parse(await readFile('extension/manifest.json', 'utf8'));
const patch = await readFile('cordis.patch.yml', 'utf8');
const protocol = await import('../extension/protocol.js');
assert.equal(pkg.name, 'dsh-edge-use');
assert.equal(manifest.name, 'dsh-edge-use');
assert.equal(manifest.version, pkg.version);
assert.equal(manifest.manifest_version, 3);
assert.deepEqual(manifest.permissions, ['debugger', 'tabs', 'tabGroups', 'storage', 'alarms', 'downloads', 'webNavigation', 'contextMenus', 'offscreen', 'clipboardWrite', 'clipboardRead']);
assert.equal(manifest.host_permissions, undefined);
assert.equal(manifest.content_scripts, undefined);
assert.equal(manifest.content_security_policy.extension_pages, "script-src 'self'; object-src 'none'; connect-src ws:");
assert.equal(protocol.PORT, 18793);
assert.ok(protocol.TOOLS.length > 0);
for (const tool of protocol.TOOLS) assert.match(tool.name, /^edge_[a-z0-9_]+$/, `public tool ${tool.name} uses the Edge prefix`);
assert.match(patch, /id:\s*dsh-edge-use/);
assert.match(patch, /name:\s*dsh-edge-use/);
assert.ok(pkg.dsh.bundle.patch);
assert.equal(pkg.engines.dsh, pkg.dsh.engines.dsh, '顶层 engines.dsh 必须与 dsh.engines.dsh 一致');
assert.equal(pkg.bin['dsh-edge-use-mcp'], 'src/mcp.js');
console.log('Conflict markers, generated client, package, Edge identity, default port and extension manifest checks passed.');
