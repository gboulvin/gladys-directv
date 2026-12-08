import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { RECEIVER_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { mockReceiver } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ host: '192.168.1.50' });
const widget = WIDGETS[RECEIVER_STATUS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content shows channel and program, and is valid', async (t) => {
  mockReceiver(t);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].value, '206 ESPN');
  assert.ok(content.components.some((c) => c.type === 'text' && c.text === 'Football'));
});

test('standby and unreachable contents are valid too', async (t) => {
  const { receiver } = mockReceiver(t, { mode: 1 });
  let content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'neutral');
  receiver.down = true;
  content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].items[0].color, 'danger');
});

test('every button is handled and answers a short toast', async (t) => {
  const { calls } = mockReceiver(t);
  const buttons = (await getContent()).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 4);
  for (const { action } of buttons) {
    const message = await widget.action(gladys, {
      actionKey: action.key,
      params: {},
      settings: {},
      config,
    });
    assert.ok(message.en.length <= 200);
  }
  assert.ok(calls.some((c) => c.includes('key=chanup')));
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', params: {}, settings: {}, config }),
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, [RECEIVER_STATUS_WIDGET]);
});
