# PlateUp Staff

Standalone C# game-mod project for the planned autonomous restaurant staff feature.

## Current prototype scope

- F7 opens and closes an in-game staff control panel.
- The panel exposes the three planned roles: waiter, dishwasher and cook.
- The panel can maintain a local list of named staff assignments and lets the player add, rename, change role and remove assignments.

**Important:** this first foundation is not yet an autonomous NPC implementation. It does not spawn a character, navigate the restaurant, interact with customers or operate appliances. Those behaviors require verified PlateUp ECS/game-version APIs and must not be simulated by the menu.

## Build prerequisites

The project intentionally uses references from the local game installation rather than redistributing proprietary game assemblies.

1. Install a compatible BepInEx 5 loader for the Epic Games copy of PlateUp (if the current game build supports it).
2. Set the MSBuild property `PlateUpManagedDir` to the game's `PlateUp_Data/Managed` directory.
3. Set `BepInExDir` to the installed BepInEx core directory.
4. Build `PlateUpStaff.csproj` with .NET Framework 4.7.2 targeting pack.

Example:

```powershell
dotnet build .\PlateUpStaff.csproj -p:PlateUpManagedDir="D:\Games\PlateUp\PlateUp_Data\Managed" -p:BepInExDir="D:\Games\PlateUp\BepInEx\core"
```

The exact loader and game version must be confirmed before treating a compiled DLL as installable. Do not copy this prototype into the live Mods folder yet.

## Planned implementation stages

1. Confirm Epic build + mod-loader compatibility.
2. Implement F7 control panel and persistent staff configuration.
3. Integrate with PlateUp ECS to create an actual controllable staff entity.
4. Implement navigation and waiter behavior.
5. Implement dishwashing behavior.
6. Implement cooking behavior and robust task selection.
7. Add launcher install/update support and in-game diagnostics.

All task decisions should run locally. No external AI server or Supabase is required.
