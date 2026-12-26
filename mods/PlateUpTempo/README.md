# PlateUp Tempo

A tiny host-side tempo mod.

## Controls
- **F6**: slower (-0.25x)
- **F7**: faster (+0.25x)
- **F8**: reset to normal speed (1.00x)

Range: 0.50x to 2.00x. The mod changes Unity's global time scale, so it affects the overall simulation rather than only the clock. It is intended for the host.

## Build
Requires the local PlateUp managed assemblies and .NET Framework 4.7.2 targeting support.

```powershell
dotnet build .\PlateUpTempo.csproj -c Release -p:GameDir="C:\Path\To\PlateUp"
```

The build copies the DLL to `PlateUp/Mods/PlateUpTempo/PlateUpTempo.dll`.

**Not yet compiled or tested against the user's installed PlateUp version.**