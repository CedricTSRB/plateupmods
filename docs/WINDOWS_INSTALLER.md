# Windows desktop installer

PlateUpMods is an Electron desktop application packaged as a Windows x64 NSIS installer.

## Local development

- Install Node.js 20.
- Run `npm install`.
- Run `npm run electron:dev`.

## Build the installer

On Windows:

- Run `npm install`.
- Run `npm run dist:win`.
- The installer is written to `release/PlateUpMods-Setup.exe`.

The NSIS wizard allows users to choose the install directory, creates Start Menu and Desktop shortcuts, and can launch the app after setup.

## Game folder connection

On first launch, select the directory containing `PlateUp.exe`. The path is stored per user in Electron's `userData` settings file. The launcher validates the selected folder and provides quick access to the game and its `Mods` directory.

## Current mod installation behavior

The desktop bridge downloads a catalog package over HTTPS, checks the response and ZIP signature/size, extracts it to a temporary directory, locates a DLL, and copies the DLL's containing directory into:

`<selected game folder>/Mods/<mod-id>`

This is the current implementation's target layout. A successful file copy does **not** by itself prove that PlateUp! loads the mod. Each package and loader combination still needs an in-game compatibility test. The launcher does not install PlateUp!, BepInEx, or other mod loaders.

## Automatic launcher updates

Packaged builds use `electron-updater` and the GitHub release named/tagged `latest`. The app checks shortly after startup and then every four hours while running. Updates download automatically and the user can restart to install them.

The GitHub Actions Windows workflow publishes the installer and updater metadata to the `latest` release on pushes to `main`. Versioned releases can be published from `v*` tags.

## Build and signing notes

GitHub Actions builds the Windows x64 NSIS installer. No code-signing certificate is configured, so Windows SmartScreen may show an unknown-publisher warning. CI confirms compilation and packaging; it does not perform an interactive Windows installation or launch PlateUp! to verify mod loading.
