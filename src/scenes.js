// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each one is
// declared in the manifest `scene_actions` field and handled here, keyed by
// that same `key`; index.js registers them with `gladys.onSceneAction`.
//
// Scene TRIGGERS are the other direction: the receiver device fires them when
// a poll sees a change (see src/devices/receiver.js).
//
// `fields` arrive resolved and validated by the core. Resolve an object of the
// declared `outputs` (scalars). Throwing fails THIS action only.
// Never fire a scene event as a consequence of a received action: a scene
// bound to that event would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { pressKey, tune } from './directv.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async change_channel(_gladys, { fields, config }) {
    const channel = Math.round(Number(fields.channel));
    logger.info(`Scene action change_channel <- ${channel}`);
    await tune(config, channel);
    return { channel };
  },

  async send_key(_gladys, { fields, config }) {
    logger.info(`Scene action send_key <- ${fields.key}`);
    await pressKey(config, fields.key);
    return { sent: true };
  },
};
