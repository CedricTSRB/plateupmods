# PlateUp Tempo

A tiny host-side gameplay mod for PlateUp! that changes the simulation speed.

## Controls

- **F6** — slower by 0.25x
- **F7** — faster by 0.25x
- **F8** — reset to normal speed

The speed is clamped between **0.50x** and **2.00x**. The mod changes Unity's global time scale, so it affects the overall simulation and is intended for the host.

## Build requirements

- Windows
- .NET Framework 4.7.2 targeting pack
- A local PlateUp! installation with its managed game assemblies

Build from this directory:

```powershell
dotnet build .\PlateUpTempo.csproj -c Release -p:GameDir="C:\Path\To\PlateUp"
```

The project copies the resulting DLL to `PlateUp/Mods/PlateUpTempo/`.

**Release status:** source is prepared, but the DLL must be compiled against the installed game's exact managed assemblies and tested in a live PlateUp! session before a downloadable launcher release can be published.
