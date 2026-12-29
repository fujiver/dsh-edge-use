import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { extensionSetup } from '../src/index.js';
import { TOOLS } from '../extension/protocol.js';

async function loadMessages(locale) {
  return JSON.parse(await readFile(new URL(`../extension/_locales/${locale}/messages.json`, import.meta.url), 'utf8'));
}
const zh = await loadMessages('zh_CN');

test('edge_setup returns manual unpacked-install instructions for the bundled Edge extension', () => {
  const setup = extensionSetup();
  assert.ok(setup.extensionPath.endsWith('extension'));
  assert.equal(setup.storeUrl, undefined);
  assert.match(setup.steps.join(' '), /edge:\/\/extensions/);
  assert.match(setup.steps.join(' '), /Load unpacked/);
  assert.match(setup.note, /does not update from an add-ons store/);
  assert.match(setup.note, /18793/);
});

test('popup asks only for the pairing code, with no port or usage text', async () => {
  const html = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  assert.match(html, /id="code"/);
  assert.match(html, /id="pair-form"/);
  assert.doesNotMatch(html, /id="port"/);
  assert.doesNotMatch(html, /使用方法：/);
  assert.doesNotMatch(html, /class="intro"/);
  assert.match(html, /data-i18n="tagline"/);
  assert.equal(zh.tagline.message, '连接你的所有 Harness 与浏览器');
});

test('popup shows connection errors right below the pairing-code row', async () => {
  const html = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  const row = html.indexOf('class="pair-row"');
  const error = html.indexOf('id="error"');
  const tabs = html.indexOf('id="tabs"');
  assert.ok(row > -1 && error > row && error < tabs, 'error box should follow the code input, above the tab list');
});

test('popup keeps foreground as the default and offers background as an opt-out', async () => {
  const html = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  // The switch must arrive checked: 0.25.0 may not change what a click does to
  // the user's window for someone who never opens this popup.
  assert.match(html, /<input type="checkbox" id="foreground" checked>/);
  assert.match(html, /data-i18n="runModeTipP1"/);
  assert.match(html, /data-i18n="runModeTipP2"/);
  assert.match(zh.runModeTipP1.message, /前台模式：需要真实输入时直接前置 Edge/);
  assert.match(zh.runModeTipP1.message, /关掉这个开关后，普通单击、原生下拉和按元素滚动直接在页面内执行/);
  assert.match(zh.runModeTipP1.message, /不抢窗口焦点/);
  assert.match(zh.runModeTipP2.message, /窗口被最小化或完全遮挡时返回 PAGE_HIDDEN/);
});

test('popup offers a checked close-without-confirmation switch', async () => {
  const html = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  assert.match(html, /<input type="checkbox" id="force-close" checked>/);
  assert.match(html, /data-i18n="forceClose"/);
  assert.equal(zh.forceClose.message, '关闭时不再确认');
  assert.match(zh.forceCloseTipP1.message, /不再弹出网页的“离开此网站？”提示/);
  assert.match(zh.forceCloseTipP2.message, /由你选择离开或取消/);
});

test('popup offers an idle-tab close switch that defaults on in the popup script', async () => {
  const html = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  // The markup stays unchecked so the stored choice wins; the default lives in
  // popup.js, which is what makes "unset means on" work without a migration.
  assert.match(html, /<input type="checkbox" id="idle-close">/);
  assert.doesNotMatch(html, /id="idle-close" checked/);
  assert.match(html, /data-i18n="idleClose"/);
  assert.equal(zh.idleClose.message, '关闭空闲标签页（默认开启）');
  assert.match(html, /id="idle-minutes"[^>]*min="0"[^>]*max="600"[^>]*value="30"/);
  assert.match(html, /id="idle-seconds"[^>]*min="0"[^>]*max="59"[^>]*value="0"/);
  assert.match(zh.idleTipP1.message, /默认 30 分 0 秒/);
  assert.match(zh.idleTipP1.message, /1 秒到 600 分钟/);
  assert.match(zh.idleTipP1.message, /只处理 Agent 打开的页面/);
  assert.match(zh.idleTipP2.message, /edge_cleanup/);
  const script = await readFile(new URL('../extension/popup.js', import.meta.url), 'utf8');
  assert.match(script, /autoCloseIdleTabs !== false/);
});

test('popup does not link to an unavailable store or upstream repository', async () => {
  const popup = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  assert.doesNotMatch(popup, /github\.com|chromewebstore|edge\.microsoft\.com/);
});

test('popup and settings describe manual Edge loading instead of store updates', async () => {
  const popup = await readFile(new URL('../extension/popup.html', import.meta.url), 'utf8');
  assert.match(popup, /<h1>dsh-edge-use<\/h1>/);
  assert.match(popup, /data-i18n="tagline"/);
  const client = await readFile(new URL('../src/client.js', import.meta.url), 'utf8');
  assert.match(client, /Load unpacked/);
  assert.match(client, /edge:\/\/extensions/);
  assert.doesNotMatch(client, /const repositoryUrl =|checkRelease|sectionUpdate/);
});

test('cross-Harness messaging tools are advertised and warn that messages are untrusted', () => {
  const byName = new Map(TOOLS.map(tool => [tool.name, tool]));
  const send = byName.get('edge_send_message');
  const messages = byName.get('edge_messages');
  assert.ok(send, 'edge_send_message is registered');
  assert.ok(messages, 'edge_messages is registered');
  assert.match(send.description, /untrusted/i);
  assert.match(send.description, /not from the user/i);
  assert.match(messages.description, /untrusted/i);
  assert.match(messages.description, /not from the user/i);
  assert.deepEqual(send.parameters.required, ['text']);
  assert.equal(send.parameters.properties.to.maxLength, 5);
  assert.equal(send.parameters.properties.text.maxLength, 800);
  assert.equal(send.parameters.properties.text.allowEmpty, false);
  assert.equal(messages.parameters.properties.after.minimum, 1);
  assert.equal(messages.parameters.properties.limit.maximum, 50);
  for (const tool of [send, messages]) {
    assert.equal('tabId' in tool.parameters.properties, false, `${tool.name} does not take a tabId`);
    assert.equal(tool.parameters.additionalProperties, false);
  }
});
