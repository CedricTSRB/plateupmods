# Backend plan

The frontend preview deliberately does not pretend to create accounts or host files. Production should use Supabase (or an equivalent hosted backend).

## Authentication
- Email/password registration and login, email verification, password reset.
- Public creator profile linked to authenticated user ID.
- Roles: member, trusted creator, moderator, administrator.
- Never store plaintext passwords in application tables or this Git repository.

## Database entities
- profiles: user_id, display_name, avatar_path, bio, role, created_at.
- mods: id, owner_id, slug, title, summary, description, category, icon_path, status, created_at.
- mod_versions: id, mod_id, version, game_version, changelog, package_path, checksum_sha256, created_at.
- mod_media: id, mod_id, storage_path, sort_order.
- mod_reviews: id, mod_id, user_id, rating, body, created_at.
- mod_downloads: id, version_id, created_at.

## Storage and safety
- Private quarantine bucket for new uploads; public distribution bucket only after moderation.
- Enforce file-size limits, allowed archive types, checksums and malware scanning before publication.
- Use signed upload/download URLs and row-level security. Users may edit only their own drafts; moderators control publication.
- Do not execute uploaded mod code on the server. Client-side mod installation must show source, version and permissions clearly.
- Keep service-role keys exclusively in server-side secret storage. Never put them in Vite variables.

## Local setup
1. Create a Supabase project.
2. Add its public project URL and anon key to a local .env file based on .env.example.
3. Keep service-role keys exclusively in server-side secret storage.

## Roadmap
1. UI foundation (current).
2. Supabase auth, profiles and catalog persistence.
3. Secure upload pipeline, moderation and downloads.
4. Windows desktop packaging (Tauri) and safe PlateUp! / Epic install detection.
5. Mod install/update profiles, dependency checks and launcher self-updates.
