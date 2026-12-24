# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- An error of Gladys right after the connection (restart, too many requests) no longer stops the integration.

## [1.1.0] - 2026-12-09

### Added

- DirecTV receiver device (local SHEF API, no cloud): power/standby, current channel (readable and tunable) and program title, polled at the chosen interval.
- Scene triggers _Channel changed_ and _Receiver on or standby_, scene actions _Change channel_ and _Press a remote key_, and the _DirecTV receiver_ dashboard widget.
- "Test the connection" button in the configuration, and en/fr/de/es texts everywhere.

### Fixed

- Manifest `config_schema`: text fields now use the `string` type, as the store requires (it rejected `text`).

### Changed

- Checked `@gladysassistant/integration-sdk`: 0.16.1 is already the latest version.

### Removed

- The template's demo devices, weather driver, example scenes and widget.

[Unreleased]: https://github.com/gboulvin/gladys-directv/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-directv/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-directv/releases/tag/v1.1.0
