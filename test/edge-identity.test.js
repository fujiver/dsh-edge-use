import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PORT, TOOLS } from '../extension/protocol.js';
import { remote } from '../src/settings-contract.js';
import { extensionSetup } from '../src/index.js';

test('Edge connector keeps an independent identity and default port from dsh-chrome-use', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const manifest = JSON.parse(await readFile(new URL('../extension/manifest.json', import.meta.url), 'utf8'));
  const patch = await readFile(new URL('../cordis.patch.yml', import.meta.url), 'utf8');
  assert.equal(pkg.name, 'dsh-edge-use');
  assert.equal(manifest.name, 'dsh-edge-use');
  assert.equal(manifest.version, pkg.version);
  assert.equal(pkg.bin['dsh-edge-use-mcp'], 'src/mcp.js');
  assert.equal(PORT, 18793);
  assert.ok(TOOLS.length > 0);
  for (const tool of TOOLS) assert.match(tool.name, /^edge_[a-z0-9_]+$/);
  assert.equal(TOOLS.some(tool => tool.name.startsWith('chrome_')), false);
  assert.match(patch, /id:\s*dsh-edge-use/);
  assert.match(patch, /name:\s*dsh-edge-use/);
  assert.equal(remote.package, 'dsh-edge-use');
  assert.ok(remote.descriptors.every(descriptor => descriptor.namespace === 'edgeUseStatus'));
  const setup = extensionSetup();
  assert.match(setup.extensionPath, /extension$/);
  assert.equal(setup.storeUrl, undefined);
  assert.match(setup.steps.join(' '), /edge:\/\/extensions/);
});
