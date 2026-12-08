import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { REMOTE_KEYS } from '../src/directv.js';
import { normalizeConfig } from '../src/config.js';
import { mockReceiver } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ host: '192.168.1.50' });
const gladys = createFakeGladys();

test('change_channel tunes the receiver and returns the channel', async (t) => {
  const { calls } = mockReceiver(t);
  const outputs = await SCENE_ACTIONS.change_channel(gladys, {
    fields: { channel: '501' },
    config,
  });
  assert.deepEqual(outputs, { channel: 501 });
  assert.ok(calls[0].startsWith('/tv/tune?major=501'));
});

test('send_key presses the key, and refuses an unknown one', async (t) => {
  const { calls } = mockReceiver(t);
  assert.deepEqual(await SCENE_ACTIONS.send_key(gladys, { fields: { key: 'guide' }, config }), {
    sent: true,
  });
  assert.ok(calls[0].startsWith('/remote/processKey?key=guide'));
  await assert.rejects(
    SCENE_ACTIONS.send_key(gladys, { fields: { key: 'format' }, config }),
    /Unknown/,
  );
});

test('a failing receiver fails the action', async (t) => {
  mockReceiver(t, { down: true });
  await assert.rejects(SCENE_ACTIONS.change_channel(gladys, { fields: { channel: 5 }, config }));
});

test('the send_key options are exactly the keys the client accepts', () => {
  const action = manifest.scene_actions.find((a) => a.key === 'send_key');
  const options = action.fields[0].options.map((o) => o.value);
  assert.deepEqual(options, REMOTE_KEYS);
});

test('every output the handlers return is declared in the manifest', async (t) => {
  mockReceiver(t);
  const returned = {
    change_channel: await SCENE_ACTIONS.change_channel(gladys, { fields: { channel: 5 }, config }),
    send_key: await SCENE_ACTIONS.send_key(gladys, { fields: { key: 'play' }, config }),
  };
  for (const [key, outputs] of Object.entries(returned)) {
    const declared = manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);
    assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
  }
});

test('every multi-language text of the manifest has en, fr, de and es', () => {
  const missing = [];
  const walk = (node, path) => {
    if (Array.isArray(node)) node.forEach((n, i) => walk(n, `${path}[${i}]`));
    else if (node && typeof node === 'object') {
      if ('en' in node) {
        for (const lang of ['fr', 'de', 'es']) if (!node[lang]) missing.push(`${path}.${lang}`);
      } else Object.entries(node).forEach(([k, v]) => walk(v, `${path}.${k}`));
    }
  };
  walk(manifest, 'manifest');
  assert.deepEqual(missing, []);
});
