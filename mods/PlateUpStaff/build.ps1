param(
    [string]$GamePath = ""
)
$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($GamePath)) {
    $candidates = @(
        "$env:ProgramFiles\Epic Games\PlateUp",
        "$env:ProgramFiles\Epic Games\PlateUp\PlateUp",
        "$env:ProgramFiles(x86)\Epic Games\PlateUp",
        "$env:ProgramFiles(x86)\Epic Games\PlateUp\PlateUp"
    )
    $GamePath = $candidates | Where-Object { Test-Path (Join-Path $_ "PlateUp.exe") } | Select-Object -First 1
}
if ([string]::IsNullOrWhiteSpace($GamePath) -or !(Test-Path (Join-Path $GamePath "PlateUp.exe"))) {
    throw "PlateUp.exe nicht gefunden. Starte das Skript mit -GamePath 'C:\Pfad\zum\PlateUp-Ordner'."
}

$managed = Join-Path $GamePath "PlateUp_Data\Managed"
if (!(Test-Path $managed)) { throw "PlateUp_Data\Managed fehlt: $managed" }
$required = @("KitchenMods.dll", "Unity.Entities.dll", "UnityEngine.CoreModule.dll")
$missing = $required | Where-Object { !(Test-Path (Join-Path $managed $_)) }
if ($missing.Count -gt 0) { throw "Fehlende Spielbibliotheken: $($missing -join ', ')" }

Write-Host "PlateUp erkannt: $GamePath"
Write-Host "Spielbibliotheken gefunden. Baue native PlateUp-Mod..."
dotnet build (Join-Path $PSScriptRoot "PlateUpStaff.csproj") -c Release "-p:GamePath=$GamePath"
if ($LASTEXITCODE -ne 0) { throw "Build fehlgeschlagen." }

$dll = Get-ChildItem (Join-Path $PSScriptRoot "bin\Release") -Filter "PlateUpStaff.dll" -Recurse | Select-Object -First 1
if (!$dll) { throw "PlateUpStaff.dll wurde nach dem Build nicht gefunden." }
$modDir = Join-Path $GamePath "Mods\PlateUpStaff"
New-Item -ItemType Directory -Force -Path $modDir | Out-Null
Copy-Item $dll.FullName (Join-Path $modDir "PlateUpStaff.dll") -Force
Write-Host "Mod abgelegt: $modDir"
Write-Host "Starte PlateUp und drücke F7. Dies testet den Mod-Loader und das Mitarbeiter-Menü."
