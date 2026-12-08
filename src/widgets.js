// -----------------------------------------------------------------------------
// Dashboard widgets. The manifest `widgets` field declares the identity; at
// runtime the integration returns a declarative content that the core renders.
//
// Each entry of WIDGETS is keyed by the widget `key` and exposes
// `get(gladys, { settings, language, units, config })` and an optional
// `action(gladys, { actionKey, params, settings, config })` for its buttons.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { pressKey, readState } from './directv.js';

const logger = createLogger({ name: 'widgets' });

// Widget key, as declared in the manifest `widgets` field.
export const RECEIVER_STATUS_WIDGET = 'receiver_status';

// `button` actions of the content: widget action key -> remote key to press.
// `params` are declared in the content and sent back as-is: the handler never
// receives user input (a dashboard can hang on a public wall).
const BUTTONS = {
  channel_down: { key: 'chandown', icon: 'chevron-down' },
  channel_up: { key: 'chanup', icon: 'chevron-up' },
  play_pause: { key: 'pause', icon: 'pause' },
  power: { key: 'poweroff', icon: 'power' },
};

const text = (en, fr, de, es) => ({ en, fr, de, es });

// One read of the receiver feeds both the status row and the program title.
async function readReceiver(config) {
  try {
    const state = await readState(config);
    if (state.standby) {
      return {
        status: {
          value: text('Standby', 'En veille', 'Standby', 'En espera'),
          color: WIDGET_COLORS.NEUTRAL,
        },
      };
    }
    return {
      status: { value: `${state.channel} ${state.callsign}`.trim(), color: WIDGET_COLORS.SUCCESS },
      title: state.title ? state.title.slice(0, 150) : null,
    };
  } catch (err) {
    logger.debug(`Receiver unreachable: ${err.message}`);
    return {
      status: {
        value: text('Unreachable', 'Injoignable', 'Nicht erreichbar', 'Inaccesible'),
        color: WIDGET_COLORS.DANGER,
      },
    };
  }
}

export const WIDGETS = {
  [RECEIVER_STATUS_WIDGET]: {
    async get(_gladys, { config }) {
      logger.debug(`onWidgetGet <- ${RECEIVER_STATUS_WIDGET}`);
      const { status, title } = await readReceiver(config);
      const components = [
        {
          type: 'status',
          items: [
            {
              label: text('Receiver', 'Récepteur', 'Receiver', 'Receptor'),
              icon: 'tv',
              ...status,
            },
          ],
        },
      ];
      if (title) {
        components.push({ type: 'text', variant: 'body', text: title });
      }
      const label = {
        channel_down: text('Channel -', 'Chaîne -', 'Sender -', 'Canal -'),
        channel_up: text('Channel +', 'Chaîne +', 'Sender +', 'Canal +'),
        play_pause: text('Pause', 'Pause', 'Pause', 'Pausa'),
        power: text('Standby', 'Veille', 'Standby', 'Espera'),
      };
      for (const [actionKey, { icon }] of Object.entries(BUTTONS)) {
        components.push({
          type: 'button',
          label: label[actionKey],
          icon,
          style: actionKey === 'power' ? 'secondary' : 'primary',
          action: { key: actionKey, params: {} },
        });
      }
      // The state lives on the receiver, not in a device feature: a short TTL
      // keeps the dashboard close to what is on screen.
      return { ttl_seconds: 60, components };
    },

    async action(_gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${RECEIVER_STATUS_WIDGET}.${actionKey}`);
      const button = BUTTONS[actionKey];
      if (!button) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await pressKey(config, button.key);
      return text('Sent', 'Envoyé', 'Gesendet', 'Enviado');
    },
  },
};

/** Ask the core to re-pull every widget now (after a config change). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
