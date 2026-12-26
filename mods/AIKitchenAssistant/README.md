# AI Kitchen Assistant

An in-game recipe and kitchen guide for PlateUp!.

## First prototype (0.1.0)
- Press **F6** to show or hide the assistant.
- Search the starter recipe library.
- View ingredients, preparation steps and practical tips.
- Works offline; no API key or external AI service is used.

The first version is deliberately an offline assistant, not a generative AI model. The next development stage can add more recipes, card variations, appliance guidance and an optional AI-backed question panel.

## Build requirements
- Windows
- .NET Framework 4.7.2 targeting pack / Visual Studio Build Tools
- NuGet restore access for `Yariazen.PlateUp.ModBuildUtilities`
- A local PlateUp! installation
- KitchenLib installed in the game's Mods folder

Set the environment variable `PLATEUP_GAME_DIR` to the folder containing `PlateUp.exe`. Example:

```powershell
$env:PLATEUP_GAME_DIR = "D:\Games\PlateUp\PlateUp"
dotnet build .\mods\AIKitchenAssistant\AIKitchenAssistant.csproj -c Release -p:DeployToLocalMods=true
```

The game folder must contain `PlateUp_Data\Managed` and the KitchenLib workshop assembly at `Mods\KitchenLib\content\KitchenLib-Workshop.dll`.

## Important
This source has not yet been compiled against the user's installed game assemblies or tested in-game. The game version and local KitchenLib assembly must be checked before calling this release playable. The launcher integration and downloadable release package are separate follow-up tasks.

## Recipe references
The starter instructions are based on the official PlateUp! recipe wiki:
- [Salad](https://wiki.plateupgame.com/recipes/Salad)
- [Burgers](https://wiki.plateupgame.com/recipes/Burgers)
- [Pizza](https://wiki.plateupgame.com/en/recipes/Pizza)
