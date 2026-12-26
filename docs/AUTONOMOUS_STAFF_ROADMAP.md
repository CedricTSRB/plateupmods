# Autonomous Staff — technical roadmap

## Product behavior

The intended feature is a local, in-game autonomous workforce controlled with F7:

- Multiple named staff members.
- Roles: waiter, dishwasher and cook.
- Start/stop, rename and role changes while playing.
- Staff members must be real in-world entities with navigation and interactions, not a chat window or a checklist.
- Local task selection; no cloud AI service, Supabase or external server.

## Architecture boundary

The PlateUpMods desktop launcher is an installer/updater. The actual staff behavior must live in a separate C# game mod. The launcher can distribute that mod after the mod is compatible and tested.

## Critical technical dependency

PlateUp uses Unity DOTS/ECS for much of its gameplay. A visual F7 panel alone cannot make a functional employee. The mod must create or register an entity compatible with the game's player/NPC systems, provide movement/navigation, and invoke valid interaction systems for customers, plates and appliances.

The Epic Games build is a required target. Steam Workshop installation paths must not be assumed. Before implementing entity creation, verify:
- the exact Epic game build and managed assembly set;
- whether a supported BepInEx/HarmonyX loader can load code mods in that build;
- the game ECS component/system APIs and player ownership/host rules;
- whether the game update/security changes have altered mod loading.

## Milestones

- [x] Create a separate C# mod project and initial F7 UI/role-assignment prototype.
- [ ] Verify Epic loader compatibility on the user's installation.
- [ ] Persist staff assignments.
- [ ] Spawn a real in-world staff entity.
- [ ] Implement pathfinding and collision-safe movement.
- [ ] Implement waiter task loop.
- [ ] Implement dishwasher task loop.
- [ ] Implement cook task loop.
- [ ] Integrate install/update into PlateUpMods launcher.
- [ ] Test host and multiplayer behavior.

## Current limitation

The initial UI prototype is not a playable autonomous-bot release. The game-specific entity and interaction layer is deliberately not guessed or stubbed as if it worked.
