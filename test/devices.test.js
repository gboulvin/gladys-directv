import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import {
  createPoller,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  receiver,
  resolveReceiverId,
  CHANNEL_CHANGED_TRIGGER,
  POWER_CHANGED_TRIGGER,
} from '../src/devices/receiver.js';
import { normalizeConfig } from '../src/config.js';
import { mockReceiver } from './helpers.js';

const config = normalizeConfig({ host: '192.168.1.50' });

async function setup(t, state) {
  const mock = mockReceiver(t, state);
  const gladys = createFakeGladys();
  await resolveReceiverId(config);
  return { ...mock, gladys };
}

test('the external_id comes from the receiver id, not from its address', async (t) => {
  const { gladys } = await setup(t);
  assert.equal(
    receiver.deviceExternalId(gladys),
    gladys.externalIds('receiver', '028877446931').device,
  );
});

test('Gladys accepts the discovery payload, with every column it needs', async (t) => {
  const { gladys } = await setup(t);
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  const [device] = gladys.fake.discoveredDevices;
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  for (const feature of device.features) {
    assert.ok(feature.name && Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
  assert.equal(findBlueprintByDevice(gladys, device), receiver);
});

test('a poll publishes power, channel and program', async (t) => {
  const { gladys } = await setup(t);
  await receiver.onPoll(gladys, config);
  const id = gladys.externalIds('receiver', '028877446931');
  assert.equal(gladys.fake.lastState(id.feature('power')), 1);
  assert.equal(gladys.fake.lastState(id.feature('channel')), 206);
  assert.equal(gladys.fake.lastState(id.feature('program')), 'Football');
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read fires nothing');
});

test('a channel change fires channel_changed once', async (t) => {
  const { gladys, receiver: box } = await setup(t);
  await receiver.onPoll(gladys, config);
  box.major = 212;
  box.callsign = 'CNN';
  await receiver.onPoll(gladys, config);
  await receiver.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, CHANNEL_CHANGED_TRIGGER);
  assert.equal(event.data.channel, 212);
  assert.equal(event.data.callsign, 'CNN');
});

test('going to standby fires power_changed and keeps the channel', async (t) => {
  const { gladys, receiver: box } = await setup(t);
  await receiver.onPoll(gladys, config);
  box.mode = 1;
  await receiver.onPoll(gladys, config);
  const id = gladys.externalIds('receiver', '028877446931');
  assert.equal(gladys.fake.lastState(id.feature('power')), 0);
  assert.equal(gladys.fake.lastState(id.feature('channel')), 206);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => [e.key, e.data.state]),
    [[POWER_CHANGED_TRIGGER, 'standby']],
  );
});

test('commands go to the receiver and confirm the state', async (t) => {
  const { gladys, calls } = await setup(t);
  const id = gladys.externalIds('receiver', '028877446931');
  await receiver.onSetValue(gladys, {
    feature: { external_id: id.feature('channel') },
    value: 501,
    config,
  });
  await receiver.onSetValue(gladys, {
    feature: { external_id: id.feature('power') },
    value: 0,
    config,
  });
  assert.ok(calls.some((c) => c.startsWith('/tv/tune?major=501')));
  assert.ok(calls.some((c) => c.startsWith('/remote/processKey?key=poweroff')));
  assert.equal(gladys.fake.lastState(id.feature('channel')), 501);
  assert.equal(gladys.fake.lastState(id.feature('power')), 0);
  await assert.rejects(
    receiver.onSetValue(gladys, {
      feature: { external_id: id.feature('program') },
      value: 'x',
      config,
    }),
    /read-only/,
  );
});

test('the client address is sent to the receiver', async (t) => {
  const { gladys, calls } = await setup(t);
  const id = gladys.externalIds('receiver', '028877446931');
  const client = normalizeConfig({ host: '192.168.1.50', client_address: 'AABBCCDDEEFF' });
  await receiver.onSetValue(gladys, {
    feature: { external_id: id.feature('channel') },
    value: 7,
    config: client,
  });
  assert.ok(calls.at(-1).includes('clientAddr=AABBCCDDEEFF'));
});

test('an unreachable receiver fails the poll and the command', async (t) => {
  const { gladys, receiver: box } = await setup(t);
  box.down = true;
  await assert.rejects(receiver.onPoll(gladys, config), /ECONNREFUSED/);
  const id = gladys.externalIds('receiver', '028877446931');
  await assert.rejects(
    receiver.onSetValue(gladys, {
      feature: { external_id: id.feature('power') },
      value: 1,
      config,
    }),
  );
});

test('a missing address is refused before any request', async (t) => {
  const { gladys, calls } = await setup(t);
  calls.length = 0;
  await assert.rejects(receiver.onPoll(gladys, normalizeConfig()), /No receiver address/);
  assert.equal(calls.length, 0);
});

test('the test_connection action reports the receiver state, in four languages', async (t) => {
  const { gladys, receiver: box } = await setup(t);
  const on = await receiver.actions.test_connection(gladys, { config });
  assert.match(on.en, /channel 206/);
  box.mode = 1;
  assert.match((await receiver.actions.test_connection(gladys, { config })).fr, /veille/);
  box.down = true;
  const down = await receiver.actions.test_connection(gladys, { config });
  assert.deepEqual(Object.keys(down), ['en', 'fr', 'de', 'es']);
});

test('the poller reads at the configured interval and ignores unknown devices', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { gladys } = await setup(t);
  const pollDevice = createPoller();
  const device = { external_id: receiver.deviceExternalId(gladys) };
  const everyFiveMinutes = normalizeConfig({ host: 'x', poll_frequency: 300 });
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), false);
  t.mock.timers.tick(4 * DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await pollDevice(gladys, device, everyFiveMinutes), true);
  assert.equal(await pollDevice(gladys, { external_id: 'nope' }, everyFiveMinutes), false);
});
