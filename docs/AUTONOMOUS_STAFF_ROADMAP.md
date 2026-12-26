# Autonomous Staff roadmap

## Current build: native loader/menu test
- [x] Use PlateUp native `IModSystem` / `GenericSystemBase` discovery instead of assuming BepInEx.
- [x] F7 overlay with up to 8 named staff role assignments.
- [x] Persist assignments locally.
- [x] Epic-oriented local build/install script using the user's own managed game assemblies.
- [ ] Verify current game version actually loads local code mods.
- [ ] Spawn virtual player entities locally (no external server).
- [ ] Implement local task planner and safe cancellation.
- [ ] Implement waiter actions.
- [ ] Implement dishwasher actions.
- [ ] Implement cook actions.
- [ ] Add robust pathing, blocked-tile recovery and multiplayer/host validation.
- [ ] Package mod through the PlateUpMods launcher and publish a tested release.

## Technical constraints
PlateUp is a hybrid Unity ECS game. The mod must operate through ECS systems and the game's own player/input/interaction pipeline; drawing a menu or moving a transform is not enough to create a valid staff member. A prior public virtual-player mod demonstrates the player injection and pathfinding concepts, but depends on an external WebSocket server and marks some role abilities as not yet implemented. This project will not import those dependencies blindly.

Do not mark the workforce milestone complete until real in-game tasks have been tested.
