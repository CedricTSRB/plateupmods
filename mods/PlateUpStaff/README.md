# PlateUp Staff

Native PlateUp code-mod project. It uses PlateUp's own `IModSystem` loader model rather than BepInEx. The official modding guide says code mods are DLLs placed in a named folder under `Mods` beside `PlateUp.exe`, and the game discovers `IModSystem` implementations. The project uses Yariazen's build utility package to reference the local game assemblies.

## Build and install (Epic)

1. Install the .NET SDK that supports .NET Framework 4.7.2 targeting packs (Visual Studio Build Tools / Developer Pack may be required).
2. Open PowerShell in this folder.
3. Run:
   ```powershell
   Set-ExecutionPolicy -Scope Process Bypass
   .\build.ps1 -GamePath "C:\Epic Games\PlateUp"
   ```
   Use the folder that directly contains `PlateUp.exe`.
4. Start PlateUp and press F7.

The script checks for `PlateUp.exe` and required managed assemblies, builds against the local game installation and copies the DLL into `Mods\PlateUpStaff`.

## What this build currently does

- Uses the native PlateUp mod entry point (`GenericSystemBase, IModSystem`).
- Creates an F7 menu overlay.
- Adds up to eight named role assignments (waiter, dishwasher, cook).
- Allows pausing, resuming, changing roles and removing assignments.
- Saves assignments locally in `Application.persistentDataPath\PlateUpStaff.txt`.

## Important status

This is a **loader/menu test build**, not the completed autonomous workforce. It does not yet spawn virtual player entities, navigate the restaurant, serve customers, wash plates or cook food. Those actions require integration with the game's player/input/interaction systems and testing against the exact current game assemblies. The current game mod-loading policy also needs to be verified in the installed build; a successful compile alone does not prove that the game will load the DLL.

No BepInEx, Supabase, cloud AI service or external server is required by this project.
