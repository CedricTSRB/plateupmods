# GitHub-only community workflow

PlateUpMods uses GitHub as its community platform. The launcher does not require Supabase, a separate database, a service-role key, or a privately hosted upload API.

## Publishing a mod

1. Build and test the mod locally.
2. Create a public GitHub Release in a repository you control and attach the ZIP package.
3. Copy the direct HTTPS release-asset URL.
4. In PlateUpMods, open **Upload a Mod**, enter the metadata and the asset URL, then continue to GitHub.
5. GitHub opens a prefilled mod-submission issue. Sign in to GitHub and submit the issue.
6. A maintainer reviews the package, its ownership/permissions, compatibility, ZIP layout, and download URL.
7. For an approved package, a maintainer adds a catalog entry to `community/catalog.json` and commits it to `main`.

**Important:** The launcher does not upload the ZIP bytes itself. The creator uploads the asset to GitHub Releases; the launcher only prepares the metadata and opens the review issue. There is no separate PlateUpMods account system or in-app creator dashboard.

## Package requirements

- Use a public HTTPS GitHub Release asset URL.
- Provide a valid ZIP containing at least one `.dll`.
- The current desktop installer locates the first DLL in the extracted archive and installs the directory containing that DLL into `<PlateUp game folder>/Mods/<mod-id>`.
- Keep files required at runtime in the same directory as the mod DLL. Nested or multi-project package layouts need to be tested carefully before approval.
- The package must be built for PlateUp! and tested against the target game/mod-loader version.
- Never include passwords, private tokens, or other secrets in a package.

## Catalog format

The public catalog is `community/catalog.json`. Each published mod should have:
- A stable `id` using letters, numbers, and hyphens.
- `title`, `summary`, `description`, `category`, and `creator`.
- At least one `versions` entry with a version string and a direct HTTPS `package_url`.
- Optional game-version and changelog metadata.

Entries without a version and package URL are development placeholders, not downloadable releases. The launcher now hides these from the downloadable catalog.

## Moderation checklist

- Confirm the package is a ZIP and inspect its contents.
- Confirm the creator has rights to distribute it.
- Confirm the metadata and game compatibility claims.
- Verify that the archive contains the expected DLL and required adjacent files.
- Test installation and launch on a clean supported PlateUp! installation.
- Approve only packages that have passed the checks above.

## Current limitations

- No direct ZIP upload from inside the launcher.
- No separate user accounts or password-based authentication.
- No private creator dashboard or download analytics.
- The catalog is curated by maintainers through Git commits.
- Mod installation has not yet been confirmed in a live PlateUp! game session for every package/loader combination.
