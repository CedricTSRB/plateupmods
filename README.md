# PlateUpMods

A community mod manager for PlateUp!, with a cozy restaurant-inspired interface.

## Download

[![Download PlateUpMods for Windows](https://img.shields.io/badge/Download-Windows%20Installer-2f7d45?style=for-the-badge&logo=windows)](https://github.com/CedricTSRB/PlateUpMods/releases/latest/download/PlateUpMods-Setup.exe)

**[Download the latest PlateUpMods installer](https://github.com/CedricTSRB/PlateUpMods/releases/latest/download/PlateUpMods-Setup.exe)**

You can also view all versions on the [Releases page](https://github.com/CedricTSRB/PlateUpMods/releases).

> The download link becomes active after the first version is published as a GitHub Release. Windows may show a SmartScreen warning because the installer is not currently code-signed.

## Installation

1. Download `PlateUpMods-Setup.exe` using the link above.
2. Run the installer and choose an installation folder if desired.
3. Start PlateUpMods from the desktop shortcut or Start menu.
4. In the desktop setup section, select the folder containing `PlateUp.exe`.

## Current project status

The Windows desktop shell includes live community catalog support, creator accounts, ZIP uploads, private package storage, signed downloads, and a moderation queue. A Supabase project must be configured once in the app Settings before community accounts and uploads can be used.

**Important:** New uploads remain private until approved by a moderator. This launcher build does not automatically install BepInEx or install uploaded mods into the game. The mod installer workflow is a separate feature.

## Development

Requirements: Node.js 20 or newer.

```bash
npm install
npm run dev
```

Build the Windows installer locally:

```bash
npm run dist:win
```

## Publishing a new version

1. Update the version in `package.json`.
2. Commit and push the changes to `main`.
3. Create and push a version tag, for example:

```bash
git tag v1.1.0
git push origin v1.1.0
```

GitHub Actions builds the Windows installer and attaches `PlateUpMods-Setup.exe` to the matching GitHub Release. The download link above always points to the latest published release.

Before using uploads, follow the [community backend setup guide](docs/BACKEND.md). See [CHANGELOG.md](CHANGELOG.md) and [Windows installer documentation](docs/WINDOWS_INSTALLER.md) for more details.
