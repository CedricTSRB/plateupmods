# PlateUpMods

A community mod manager concept for PlateUp!, inspired by the discoverability of modern mod platforms and styled around the game's cozy restaurant atmosphere.

## Project status

This repository starts fresh. The first milestone is a polished desktop-style web UI and a documented backend contract. Real user accounts and shared mod-file storage require configured backend services; no credentials or passwords are stored in this repository.

## Planned stack

- React + TypeScript + Vite
- Responsive PlateUp-inspired interface
- Supabase Auth, Postgres and Storage (configured separately)
- Desktop packaging milestone: Tauri for Windows

## Development

```bash
npm install
npm run dev
```

See `CHANGELOG.md` and `docs/BACKEND.md` for current scope and setup.