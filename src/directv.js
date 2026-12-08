// -----------------------------------------------------------------------------
// Client of the DirecTV receiver's external-access API (SHEF), plain HTTP on
// the local network (port 8080). It has to be enabled on the receiver:
// Settings → Whole-Home → External Device → Allow external access.
//
// Reference: "DirecTV SHEF Command Set" (v1.3.1).
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 5000;

// Remote keys the receiver understands (`/remote/processKey?key=...`), with
// the labels shown in the scene editor (see the manifest `send_key` action).
export const REMOTE_KEYS = [
  'poweron',
  'poweroff',
  'play',
  'pause',
  'stop',
  'rew',
  'ffwd',
  'record',
  'chanup',
  'chandown',
  'prev',
  'guide',
  'menu',
  'info',
  'list',
  'exit',
  'back',
  'select',
  'up',
  'down',
  'left',
  'right',
];

/** Receiver mode reported by /info/mode. */
export const MODE = { ACTIVE: 0, STANDBY: 1 };

/**
 * Call one SHEF endpoint and resolve its JSON body. Throws when the receiver
 * is not configured, unreachable, or refuses the command.
 */
export async function shef(config, path, params = {}) {
  if (!config.host) {
    throw new Error('No receiver address configured');
  }
  const url = new URL(`http://${config.host}:${config.port}${path}`);
  for (const [key, value] of Object.entries({ ...params, clientAddr: config.client_address })) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || (body.status && body.status.code !== 200)) {
    const reason = body.status?.msg ?? response.statusText;
    throw new Error(`Receiver refused ${path}: ${reason || response.status}`);
  }
  return body;
}

/** Hardware identity of the receiver, stable across IP changes. */
export async function getReceiverId(config) {
  const { receiverId } = await shef(config, '/info/getVersion');
  const id = String(receiverId ?? '').replace(/[^A-Za-z0-9]/g, '');
  if (!id) {
    throw new Error('The receiver did not report its id');
  }
  return id;
}

/** True when the receiver is in standby. */
export async function isStandby(config) {
  const { mode } = await shef(config, '/info/mode');
  return mode === MODE.STANDBY;
}

/** What is on screen: { major, minor, callsign, title, episodeTitle... }. */
export function getTuned(config) {
  return shef(config, '/tv/getTuned');
}

export async function tune(config, channel) {
  await shef(config, '/tv/tune', { major: channel });
}

export async function pressKey(config, key) {
  if (!REMOTE_KEYS.includes(key)) {
    throw new Error(`Unknown remote key: ${key}`);
  }
  await shef(config, '/remote/processKey', { key });
}

/** Read the whole state in one go: power, channel and program. */
export async function readState(config) {
  if (await isStandby(config)) {
    return { standby: true };
  }
  const tuned = await getTuned(config);
  return {
    standby: false,
    channel: Number(tuned.major),
    callsign: tuned.callsign ?? '',
    title: tuned.title ?? '',
  };
}
