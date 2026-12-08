// -----------------------------------------------------------------------------
// Device type: DirecTV receiver.
//
// One device per configured receiver, with three features:
//   - power   : on / standby (read and write);
//   - channel : channel being watched (read and write: tunes the receiver);
//   - program : title of the program being watched (read only).
//
// The receiver cannot push: it is polled, and the scene triggers are fired
// when a poll sees a change.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { getReceiverId, pressKey, readState, tune } from '../directv.js';

const DEVICE_TYPE = 'receiver';

const logger = createLogger({ name: DEVICE_TYPE });

const FEATURE = { POWER: 'power', CHANNEL: 'channel', PROGRAM: 'program' };

// Scene trigger keys, as declared in the manifest `scene_triggers` field.
// Keys are forever: scenes store them.
export const CHANNEL_CHANGED_TRIGGER = 'channel_changed';
export const POWER_CHANGED_TRIGGER = 'power_changed';

// The platform id is the receiver's own id (read from the box), never its IP
// address or its name: they change, and the external_id must not. It is known
// once `resolveReceiverId` succeeded.
let receiverId = null;

// What the previous poll saw, to fire an event only on a change (and not on
// the very first read after a start).
let lastSeen = null;

export function resetReceiverState() {
  receiverId = null;
  lastSeen = null;
}

/** Ask the receiver for its id: needed before the device can be published. */
export async function resolveReceiverId(config) {
  receiverId = await getReceiverId(config);
  return receiverId;
}

const text = (en, fr, de, es) => ({ en, fr, de, es });

export const receiver = {
  key: DEVICE_TYPE,

  // Scene triggers this device fires (checked against the manifest by the tests).
  sceneTriggers: [CHANNEL_CHANGED_TRIGGER, POWER_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return receiverId ? gladys.externalIds(DEVICE_TYPE, receiverId).device : null;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, receiverId);
    return {
      name: config.client_address === '0' ? 'DirecTV receiver' : 'DirecTV client',
      external_id: ids.device,
      // Gladys polls a device carrying a poll_frequency; the refresh interval
      // of the config is applied by the poll dispatcher (see createPoller).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Power',
          external_id: ids.feature(FEATURE.POWER),
          category: DEVICE_FEATURE_CATEGORIES.SWITCH,
          type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
          min: 0,
          max: 1,
          read_only: false,
          has_feedback: true,
          keep_history: true,
        },
        {
          name: 'Channel',
          external_id: ids.feature(FEATURE.CHANNEL),
          category: DEVICE_FEATURE_CATEGORIES.TELEVISION,
          type: DEVICE_FEATURE_TYPES.TELEVISION.CHANNEL,
          min: 1,
          max: 9999,
          read_only: false,
          has_feedback: true,
          keep_history: false,
        },
        {
          name: 'Program',
          external_id: ids.feature(FEATURE.PROGRAM),
          category: DEVICE_FEATURE_CATEGORIES.TEXT,
          type: DEVICE_FEATURE_TYPES.TEXT.TEXT,
          min: 0,
          max: 0,
          read_only: true,
          has_feedback: false,
          keep_history: false,
        },
      ],
    };
  },

  async onPoll(gladys, config) {
    const state = await readState(config);
    const ids = gladys.externalIds(DEVICE_TYPE, receiverId);
    const previous = lastSeen;
    lastSeen = {
      standby: state.standby,
      channel: state.standby ? previous?.channel : state.channel,
    };

    await gladys.publishState(ids.feature(FEATURE.POWER), state.standby ? 0 : 1);
    if (!state.standby) {
      await gladys.publishState(ids.feature(FEATURE.CHANNEL), state.channel);
      await gladys.publishState(ids.feature(FEATURE.PROGRAM), { text: state.title });
    }

    if (previous && previous.standby !== state.standby) {
      await gladys.publishSceneEvent(POWER_CHANGED_TRIGGER, {
        device: ids.device,
        state: state.standby ? 'standby' : 'on',
      });
    }
    if (previous && !state.standby && previous.channel !== state.channel) {
      await gladys.publishSceneEvent(CHANNEL_CHANGED_TRIGGER, {
        device: ids.device,
        channel: state.channel,
        callsign: state.callsign,
        title: state.title,
      });
    }
  },

  async onSetValue(gladys, { feature, value, config }) {
    const ids = gladys.externalIds(DEVICE_TYPE, receiverId);
    if (feature.external_id === ids.feature(FEATURE.POWER)) {
      logger.info(`Command: power ${value === 1 ? 'on' : 'standby'}`);
      await pressKey(config, value === 1 ? 'poweron' : 'poweroff');
      await gladys.publishState(feature.external_id, value === 1 ? 1 : 0);
    } else if (feature.external_id === ids.feature(FEATURE.CHANNEL)) {
      logger.info(`Command: tune to ${value}`);
      await tune(config, Math.round(value));
      await gladys.publishState(feature.external_id, Math.round(value));
    } else {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
  },

  // Manifest action: the "Test the connection" button of the Configuration screen.
  actions: {
    async test_connection(_gladys, { config }) {
      try {
        const state = await readState(config);
        return state.standby
          ? text(
              'Connected: the receiver is in standby.',
              'Connecté : le récepteur est en veille.',
              'Verbunden: Der Receiver ist im Standby.',
              'Conectado: el receptor está en espera.',
            )
          : text(
              `Connected: channel ${state.channel} (${state.callsign}).`,
              `Connecté : chaîne ${state.channel} (${state.callsign}).`,
              `Verbunden: Sender ${state.channel} (${state.callsign}).`,
              `Conectado: canal ${state.channel} (${state.callsign}).`,
            );
      } catch (err) {
        logger.warn(`Connection test failed: ${err.message}`);
        return text(
          'The receiver does not answer. Check the address and that external access is allowed.',
          "Le récepteur ne répond pas. Vérifiez l'adresse et que l'accès externe est autorisé.",
          'Der Receiver antwortet nicht. Prüfen Sie die Adresse und den externen Zugriff.',
          'El receptor no responde. Compruebe la dirección y que el acceso externo esté permitido.',
        );
      }
    },
  },
};
