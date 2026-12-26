# AI Kitchen Assistant

An in-game recipe and kitchen guide for PlateUp!.

## First prototype (0.1.0)
- Press **F6** to show or hide the assistant.
- Search the starter recipe library.
- View ingredients, preparation steps and practical tips.
- Works offline; no API key or external AI service is used.

This first prototype is an offline recipe helper, not a generative AI model.

## Easy build and local install (Windows / Epic or Steam)
1. Make sure **KitchenLib** is installed in your PlateUp! game's `Mods` folder. KitchenLib also requires its Workshop dependencies (HarmonyX / PlatePatch).
2. Download or clone this repository.
3. Double-click `build-and-install.bat` in this folder.
4. When asked, paste the full folder path that contains `PlateUp.exe` (not the exe itself).
5. Wait for the script to finish, then launch PlateUp!.

The script restores the required NuGet packages, compiles the mod against the game assemblies on your own PC, and copies the resulting DLL into `<PlateUp folder>\Mods\AIKitchenAssistant\`. If compilation fails, it keeps the error visible and does not claim the mod was installed.

Requirements: Windows, .NET SDK 8 or later, internet access for the first NuGet restore, and a valid PlateUp! installation with `PlateUp_Data\Managed` and KitchenLib installed.

## Manual build
From this directory:

```powershell
dotnet build .\AIKitchenAssistant.csproj -c Release -p:PlateUpGameDir="D:\Games\PlateUp"
```

## Current limitations
- The source has not yet been compiled against your local game version or tested in-game.
- The starter recipe library currently contains Salad, Burger and Pizza.
- No live AI chat, complete recipe catalogue, launcher integration or automatic mod updater is included yet.
- If your Epic install has a different mod-loader / KitchenLib layout, the build will report the missing reference rather than silently producing a fake working mod.

## Recipe references
- [Salad](https://wiki.plateupgame.com/recipes/Salad)
- [Burgers](https://wiki.plateupgame.com/recipes/Burgers)
- [Pizza](https://wiki.plateupgame.com/en/recipes/Pizza)
