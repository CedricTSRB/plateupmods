param(
    [string]$GamePath = ""
)
$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($GamePath)) {
    $candidates = @(
        "$env:ProgramFiles\Epic Games\PlateUp",
        "$env:ProgramFiles\Epic Games\PlateUp\PlateUp",
        "$env:ProgramFiles(x86)\Epic Games\PlateUp",
        "$env:ProgramFiles(x86)\Epic Games\PlateUp\PlateUp",
        "$env:ProgramFiles(x86)\Steam\steamapps\common\PlateUp\PlateUp"
    )
    $GamePath = $candidates | Where-Object { Test-Path (Join-Path $_ "PlateUp.exe") } | Select-Object -First 1
}
if ([string]::IsNullOrWhiteSpace($GamePath) -or !(Test-Path (Join-Path $GamePath "PlateUp.exe"))) {
    throw "PlateUp.exe nicht gefunden. Starte das Skript mit -GamePath 'C:\Pfad\zum\PlateUp-Ordner'."
}

$managed = Join-Path $GamePath "PlateUp_Data\Managed"
if (!(Test-Path $managed)) { throw "PlateUp_Data\Managed fehlt: $managed" }
$required = @("KitchenMods.dll", "Unity.Entities.dll", "UnityEngine.CoreModule.dll", "Controllers.dll")
$missing = $required | Where-Object { !(Test-Path (Join-Path $managed $_)) }
if ($missing.Count -gt 0) { throw "Fehlende Spielbibliotheken: $($missing -join ', ')" }

Write-Host "PlateUp erkannt: $GamePath"
Write-Host "Baue PlateUp Staff mit den lokalen Spielbibliotheken..."
dotnet build (Join-Path $PSScriptRoot "PlateUpStaff.csproj") -c Release "-p:GameDir=$GamePath"
if ($LASTEXITCODE -ne 0) { throw "Build fehlgeschlagen. Die vollständigen Compilerfehler stehen oberhalb dieser Meldung." }

$dll = Join-Path $PSScriptRoot "bin\Release\net472\PlateUpStaff.dll"
if (!(Test-Path $dll)) { throw "PlateUpStaff.dll wurde nach dem Build nicht gefunden: $dll" }
$modDir = Join-Path $GamePath "Mods\PlateUpStaff"
New-Item -ItemType Directory -Force -Path $modDir | Out-Null
Copy-Item $dll (Join-Path $modDir "PlateUpStaff.dll") -Force
Write-Host "Mod installiert: $modDir"
Write-Host "Starte PlateUp. F8 startet/stoppt die Mitarbeiter, F1 öffnet die Küchenkarte, F7 fügt einen Mitarbeiter hinzu."
