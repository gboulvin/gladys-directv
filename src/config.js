// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of the manifest. This module provides the defaults and
// normalizes the received object, so the rest of the code never deals with
// `undefined` or with numbers arriving as strings.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  host: '',
  // Port of the receiver's external-access API (SHEF), 8080 on DirecTV boxes.
  port: 8080,
  // "0" is the main receiver; a Genie client (mini box) has its own MAC-like
  // address, sent as `clientAddr` to the receiver.
  client_address: '0',
  // Seconds between two reads of the receiver. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller
  // in src/devices/index.js).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const port = Number(raw.port ?? DEFAULT_CONFIG.port);
  const pollFrequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    port: Number.isInteger(port) && port > 0 && port < 65536 ? port : DEFAULT_CONFIG.port,
    client_address: String(raw.client_address ?? DEFAULT_CONFIG.client_address).trim() || '0',
    poll_frequency:
      Number.isFinite(pollFrequency) && pollFrequency >= 60
        ? pollFrequency
        : DEFAULT_CONFIG.poll_frequency,
  };
}
