# Windows desktop installer

PlateUpMods is packaged with Electron and electron-builder as a Windows x64 NSIS installer.

## Local development
- `npm install`
- `npm run electron:dev`

## Build the installer
- Run on Windows with Node.js 20 installed.
- `npm install`
- `npm run dist:win`
- The installer is written to `release/PlateUpMods Setup 1.1.0.exe` (the exact artifact name includes the version).

The NSIS wizard allows users to choose the install directory, creates Start Menu and Desktop shortcuts, and can launch the app after setup.

## Game folder connection
On first launch, choose the directory containing `PlateUp.exe`. PlateUpMods stores this per-user setting under Electron's userData directory. The desktop bridge can open the selected game folder, the BepInEx plugin target (`BepInEx/plugins`), and the app settings directory.

The installer installs PlateUpMods only. It does not install or modify PlateUp!, BepInEx, or third-party mods. Actual mod downloading, compatibility checks, safe extraction, and installation must be implemented before community packages can be installed.

## GitHub Actions
The Windows workflow builds the installer on pushes to main and uploads the EXE as a workflow artifact for 30 days. No code-signing certificate is configured, so Windows SmartScreen may show an unknown-publisher warning.
