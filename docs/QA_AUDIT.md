# PlateUpMods — launcher audit

Audit date: 2026-12-26  
Repository: https://github.com/CedricTSRB/PlateUpMods  
Audited branch baseline: `main` at `eb7f774d4b46d8ff07f440cd6773003e2847e406`

## Changes in this audit branch

- The Discover catalog now excludes entries that have no versioned HTTPS package URL. Development placeholders no longer appear as downloadable community mods.
- Sorting now genuinely toggles between A–Z and Z–A instead of showing a “Popular” option that used the same alphabetical comparator.
- Backend and Windows installer documentation has been rewritten to match the current GitHub-only workflow and the actual desktop installation implementation.
- This audit document records what CI proves and what still requires real-world testing.

## Automated checks observed on GitHub

Latest main-branch commit at audit time: `eb7f774d4b46d8ff07f440cd6773003e2847e406`.

| Check | Result | What it proves |
|---|---|---|
| Build and type-check | PASS | `npm install` and `npm run build` completed successfully on GitHub Actions (Ubuntu / Node 20). |
| Windows installer | PASS | Windows x64 installer build completed; installer existence check passed; artifact and `latest` release assets were published. |
| Installer file | PUBLISHED | `PlateUpMods-Setup.exe` exists in the GitHub `latest` release. |

These are CI results from the existing `main` commit, not a claim that the changes in this audit branch have already passed CI. CI must run again against the audit branch through a pull request.

## Feature-by-feature status

| Feature | Status | Notes |
|---|---|---|
| Catalog retrieval | Implemented | Reads public `community/catalog.json` from GitHub raw content. |
| Search and category filters | Implemented | Client-side filtering of catalog metadata. |
| Alphabetical sorting | Corrected in this branch | A–Z / Z–A. |
| Mod detail view | Implemented | Shows metadata and the first listed version. |
| ZIP download and local install | Implemented, not game-verified | Requires a selected game folder, an HTTPS package URL, a valid ZIP, and a DLL. The current installer copies the directory containing the first DLL to `Mods/<id>`. |
| Game folder selection | Implemented | Validates the presence of `PlateUp.exe` and stores the path locally. |
| Launch PlateUp! | Implemented, not manually tested here | Starts the selected `PlateUp.exe`. |
| Open Mods folder | Implemented | Creates the folder if needed and opens it. |
| Launcher auto-update | Implemented, CI packaging passed | Uses the GitHub `latest` release and electron-updater. Actual update installation should be tested on a Windows machine. |
| ZIP upload inside launcher | Not implemented | The current form prepares a GitHub issue; creators must upload the ZIP to a GitHub Release themselves and paste its asset URL. |
| Creator login/account | Not implemented | GitHub handles identity on its website; the launcher has no separate accounts. |
| My Library / installed-mod manager | Partial | The current page links to the user's GitHub submissions. It does not list local installed mods or provide a full uninstall/update manager. |
| Mod uninstall UI | Not implemented | An IPC uninstall handler exists, but there is no user-facing control in the current UI. |
| Live PlateUp! compatibility | Not verified | Requires the actual game installation, game assemblies, and manual in-game checks. |

## Important limitations and risks

1. **Upload is not a direct in-app upload.** A secure direct upload flow needs a supported authentication/authorization design. Do not embed a private GitHub token in the desktop app.
2. **Mod loading must be verified.** A successful ZIP extraction and file copy does not prove that the target game build loads the installed DLL.
3. **Archive layout matters.** The current installer copies only the directory containing the first DLL it finds. Packages with required files elsewhere may be incomplete.
4. **No automated UI or integration tests exist yet.** The current workflows build/type-check and package the installer; they do not exercise buttons, network failure paths, installation rollback, or the game.
5. **No code signing.** Windows may show a SmartScreen unknown-publisher warning.

## Required manual acceptance tests

- Install the Windows EXE on a clean Windows account and launch it.
- Select a valid PlateUp! folder; then test invalid folder selection and cancellation.
- Confirm the selected path persists after closing and reopening the launcher.
- Open the game folder and Mods folder.
- Launch PlateUp! from the launcher.
- Test catalog loading with internet available and unavailable.
- Test search, each category, A–Z and Z–A sorting, and empty results.
- Install a known-good test mod ZIP; verify every required file is copied and the game loads it.
- Test malformed ZIP, non-ZIP file, oversized package, missing DLL, interrupted download, and unavailable URL.
- Test reinstall/update of an already-installed mod and confirm the previous working installation is not lost on failure.
- Test launcher update detection, download, restart, and recovery after a failed update.
- Complete a creator submission end-to-end, including release-asset hosting and maintainer approval.

## Final assessment

The project has a working build pipeline and a published Windows installer. The catalog, desktop bridge, local package installation code, and updater are present. However, the current product is **not yet a fully self-contained mod marketplace**: direct ZIP upload, real creator accounts, local installed-mod management, automated integration tests, and live game compatibility verification remain outstanding.
