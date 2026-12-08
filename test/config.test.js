import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('defaults apply to an empty config', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('values arriving as strings are coerced and trimmed', () => {
  const config = normalizeConfig({ host: ' 192.168.1.50 ', port: '8081', poll_frequency: '120' });
  assert.equal(config.host, '192.168.1.50');
  assert.equal(config.port, 8081);
  assert.equal(config.poll_frequency, 120);
});

test('invalid values fall back to the defaults', () => {
  const config = normalizeConfig({ port: 'abc', poll_frequency: 5, client_address: '  ' });
  assert.equal(config.port, 8080);
  assert.equal(config.poll_frequency, 60);
  assert.equal(config.client_address, '0');
});
