# DirecTV

DirecTV receivers: current channel, change channel, remote control, standby

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **DirecTV** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

On the receiver, allow external access: **Settings → Whole-Home → External Device → Allow external access**. Then, in the **Configuration** tab of the integration, enter the receiver's **IP address** (give it a fixed address on your router). The port (8080) and the client address (`0` = main receiver; use a Genie client's address to drive a mini box) rarely need changing. Click **Test the connection**, then save.

## Usage

The receiver shows up in the discovery tab as one device with three features: **Power** (on or standby, controllable), **Channel** (the channel being watched, change it to tune the receiver) and **Program** (the title on screen). The receiver is read at the refresh interval you chose (one minute at best). The integration only talks to the receiver on your local network: no account and no cloud.

## Scenes and dashboards

**Triggers**: _Channel changed_ (filter by channel; variables: channel, channel name, program title) and _Receiver on or standby_. **Actions**: _Change channel_ and _Press a remote key_ (power, play, pause, guide, arrows...). **Widget**: _DirecTV receiver_ shows the channel and program, with channel +/-, pause and standby buttons.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-directv/issues).
