// Shared test helpers: a fake DirecTV receiver behind a mocked fetch. Tests
// never touch the network.
import { resetReceiverState } from '../src/devices/receiver.js';

export function mockReceiver(t, state = {}) {
  const receiver = {
    receiverId: '0288 7744 6931',
    mode: 0,
    major: 206,
    callsign: 'ESPN',
    title: 'Football',
    ...state,
  };
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(`${url.pathname}${url.search}`);
    if (receiver.down) {
      throw new Error('connect ECONNREFUSED');
    }
    const bodies = {
      '/info/getVersion': { receiverId: receiver.receiverId },
      '/info/mode': { mode: receiver.mode },
      '/tv/getTuned': { major: receiver.major, callsign: receiver.callsign, title: receiver.title },
    };
    const body = bodies[url.pathname] ?? { status: { code: 200 } };
    return { ok: true, statusText: 'OK', json: async () => body };
  });
  resetReceiverState();
  return { receiver, calls };
}
