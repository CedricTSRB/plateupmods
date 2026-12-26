# Changelog

## [Unreleased] - 2026-12-26 - Visual polish

### Added
- Branded slim scrollbars in the launcher’s warm olive and chef-gold palette, including horizontal scrollbars and hover states.
- Refined desktop visual treatment with subtle depth, sticky translucent header, focus-visible accessibility, polished hover/active states, and reduced-motion support.
- Improved visual consistency across navigation, hero, mod cards, forms, dialogs, notifications, and desktop panels.


## [Unreleased] - 2026-12-26 - Reliability audit

### Changed
- Hide catalog entries that do not have a versioned HTTPS package download.
- Fix catalog sorting so A–Z and Z–A produce distinct results.
- Rewrite backend and Windows installer documentation to reflect the shipped GitHub-only workflow and current installer behavior.
- Add a feature-by-feature QA audit, observed CI results, limitations, and a manual acceptance checklist.

### Known limitations
- ZIP files are not uploaded directly by the launcher; creators host them as GitHub Release assets and submit the links for review.
- Local mod installation has not been verified in a live PlateUp! session for all loader/game versions.
- Local installed-mod inventory and a user-facing uninstall manager are incomplete.
- No automated UI/integration test suite or Windows code signing is configured.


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
