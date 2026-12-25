# Changelog

## [1.1.0] - 2026-12-26 - Windows desktop foundation

### Added
- Electron desktop shell with context isolation, sandboxing and Node integration disabled in the renderer.
- NSIS Windows x64 installer with a standard setup wizard and selectable installation directory.
- Desktop and Start Menu shortcuts.
- Windows game-folder picker validating the selected directory by checking for PlateUp.exe.
- Per-user storage for the selected game path.
- Quick access to the game folder, BepInEx plugin target and app-data folder.
- GitHub Actions workflow to build the Windows installer and upload the EXE artifact.

### Not included yet
- Installing or updating mod packages; the current version only connects to the game and intended plugin folder.
- Automatic installation of BepInEx.
- Authentication, community uploads, shared mod hosting and real catalog downloads.
- Code signing; Windows may display an unknown-publisher warning.

## [1.0.0] - 2026-12-26 - Fresh foundation

### Added
- React + TypeScript + Vite application scaffold.
- PlateUp-inspired visual identity and responsive mod discovery interface.
- Preview catalog, category filters, details, library and creator onboarding.
- Backend architecture plan.
