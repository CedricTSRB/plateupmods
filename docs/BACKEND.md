# GitHub-only community workflow

PlateUpMods uses GitHub as its only community platform. No Supabase project, external database, API key, or hosted upload service is required.

## How submissions work
1. A creator publishes their ZIP as an asset on a GitHub Release. The release can live in their own public repository.
2. In PlateUpMods, they open **Upload a Mod**, enter the metadata and the public release-asset URL, and continue to GitHub.
3. GitHub opens a prefilled mod-submission issue. The creator signs in to GitHub there and submits it.
4. A maintainer checks the ZIP, ownership/permissions, compatibility, and download URL.
5. For approved mods, a maintainer adds an entry to `community/catalog.json` and commits it to `main`.
6. The launcher reads the public JSON catalog from GitHub. Downloads open the listed HTTPS release asset.

## Review checklist
- Confirm the package is a ZIP and inspect its contents.
- Check that the mod is for PlateUp! and the metadata is accurate.
- Check that the creator has rights to distribute it.
- Test it before approval.
- Add only trusted packages to the catalog.

## Important boundaries
This approach uses GitHub's existing login and issue review flow. The desktop launcher does not collect GitHub credentials, does not upload files using a privileged token, and does not provide a separate creator dashboard with private account data. Creators host their own files in GitHub Releases; maintainers curate the public catalog. GitHub release assets have their own repository and release limits, so very large catalogs may eventually need dedicated file hosting.

The installer currently provides discovery and downloads. Automatic installation into the game directory is a separate feature.
