@echo off
setlocal
title PlateUp AI Kitchen Assistant - Build and Install
echo ===============================================
echo   PlateUp! AI Kitchen Assistant 0.1.0
echo   Build and install for local testing
echo ===============================================
echo.
where dotnet >nul 2>nul
if errorlevel 1 (
  echo ERROR: .NET SDK was not found.
  echo Install the .NET 8 SDK from https://dotnet.microsoft.com/download/dotnet/8.0
  pause
  exit /b 1
)
echo Enter the full PlateUp game folder path.
echo Example: D:\Games\PlateUp
echo This is the folder containing PlateUp.exe.
echo.
set /p GAME_DIR=PlateUp folder: 
if "%GAME_DIR%"=="" (
  echo ERROR: No folder entered.
  pause
  exit /b 1
)
if not exist "%GAME_DIR%\PlateUp.exe" (
  echo ERROR: PlateUp.exe was not found in:
  echo %GAME_DIR%
  pause
  exit /b 1
)
if not exist "%GAME_DIR%\PlateUp_Data\Managed" (
  echo ERROR: PlateUp_Data\Managed was not found. Select the actual game folder.
  pause
  exit /b 1
)
if not exist "%GAME_DIR%\Mods\KitchenLib\content\KitchenLib-Workshop.dll" (
  echo ERROR: KitchenLib was not found at:
  echo %GAME_DIR%\Mods\KitchenLib\content\KitchenLib-Workshop.dll
  echo Install KitchenLib and its required dependencies first.
  pause
  exit /b 1
)
echo.
echo Building mod and copying it into the game's Mods folder...
dotnet build "%~dp0AIKitchenAssistant.csproj" -c Release -p:PlateUpGameDir="%GAME_DIR%" -p:GamePath="%GAME_DIR%" -p:DeployToLocalMods=true
if errorlevel 1 (
  echo.
  echo BUILD FAILED. The mod was not installed. Please send a screenshot of this window.
  pause
  exit /b 1
)
if not exist "%GAME_DIR%\Mods\AIKitchenAssistant\AIKitchenAssistant.dll" (
  echo ERROR: Build completed but the DLL was not found in the Mods folder.
  pause
  exit /b 1
)
echo.
echo SUCCESS! AIKitchenAssistant.dll was installed here:
echo %GAME_DIR%\Mods\AIKitchenAssistant
echo.
echo Start PlateUp! and press F6 in-game.
pause
