# PlateUpMods

A community mod manager and discovery hub for PlateUp!, powered by GitHub only. No Supabase project, hosted database, API keys, or separate creator account system is required.

## Download
[Download the latest Windows installer](https://github.com/CedricTSRB/PlateUpMods/releases/latest/download/PlateUpMods-Setup.exe)

## Community workflow
- The public catalog is `community/catalog.json` in this repository.
- Creators host their ZIP package as an asset on a GitHub Release (their own repository is fine).
- Creators submit metadata and the public asset URL through the launcher's **Upload a Mod** page, which opens a GitHub issue.
- A maintainer reviews the issue and package, then adds the approved entry to `community/catalog.json`.
- The launcher fetches the catalog from GitHub and opens the package's HTTPS download link.

GitHub handles creator identity and issue discussion. The launcher never asks for GitHub passwords or stores access tokens. It does not silently upload files to a repository on a creator's behalf.

## Catalog format
See `community/catalog.json`. Only add trusted, reviewed packages. Each package URL must be a public HTTPS GitHub Release asset URL. Example:

```json
{
  "mods": [{
    "id": "sample-mod",
    "title": "Sample Mod",
    "summary": "A short description of the mod.",
    "description": "Full description and installation notes.",
    "category": "Gameplay",
    "creator": "GitHubUsername",
    "icon_emoji": "🍲",
    "versions": [{
      "version": "1.0.0",
      "game_version": "Any",
      "package_url": "https://github.com/owner/repo/releases/download/v1.0.0/mod.zip",
      "changelog": "Initial release"
    }]
  }]
}
```

Allowed categories: Gameplay, Libraries, Cosmetics, UI, Utilities.

## Safety and limitations
- Review every ZIP before adding it to the public catalog. ZIP files can contain executable code.
- Package hosting is provided by GitHub Releases; no file upload server is operated by PlateUpMods.
- GitHub Issues provide submissions and moderation discussion. The launcher does not implement a separate password login or automatic upload-to-GitHub API integration.
- Download counts are not tracked in this GitHub-only version.
- The Windows launcher can install approved ZIP packages containing a mod DLL into `PlateUp/Mods/<mod-id>`, uninstall them, open the mod folder, and launch PlateUp! after the user selects the game folder.
- Mods without a published, tested ZIP package remain marked as in development and cannot be installed from the catalog.
- The launcher verifies HTTPS downloads, ZIP signature and size, extracts to a temporary directory, and only installs packages that contain a DLL.

## Development
Node.js 20+:
```bash
npm install
npm run dev
npm run build
npm run dist:win
```
