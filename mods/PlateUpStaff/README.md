# PlateUp Staff – test build

Die aktuelle Bot-Engine basiert auf dem MIT-lizenzierten Projekt [Jesse-Voo/plateup-chefbot](https://github.com/Jesse-Voo/plateup-chefbot). Sie lässt zusätzliche Mitarbeiter als echte Spieler beitreten und steuert sie über die normalen Controller-Eingaben des Spiels.

## Steuerung
- **F8**: Mitarbeiter starten / stoppen
- **F1**: Küchenkarte öffnen und Mitarbeiter verwalten
- **F7**: weiteren Mitarbeiter hinzufügen
- **F5/F6**: Ausgabe- bzw. Arbeitsflächen markieren
- **F9**: Küchen-Diagnose schreiben

Rollen: Cook, Server und Dishwasher. Die Bots müssen auf dem Host laufen. Nach Installation ist ein Neustart von PlateUp erforderlich.

## Build
Die Mod benötigt die lokalen PlateUp-Spielassemblies unter `PlateUp_Data/Managed`. Das Projekt verwendet .NET Framework 4.7.2 und das .NET SDK. Der Spielordner muss auf den Ordner mit `PlateUp.exe` zeigen:

```powershell
dotnet build .\PlateUpStaff.csproj -c Release -p:GameDir="C:\Pfad\zu\PlateUp"
```

Die Ausgabe wird nach `Mods/PlateUpStaff/PlateUpStaff.dll` kopiert.

## Herkunft und Lizenz
Bot-Logik adaptiert aus [Jesse-Voo/plateup-chefbot](https://github.com/Jesse-Voo/plateup-chefbot), Copyright (c) 2026 Jesse Voogt, MIT License. Lizenztext liegt in `LICENSE-ChefBot.txt`.

**Wichtig:** Upstream wurde laut Projekt-README mit PlateUp 1.5.3 getestet. Diese Integration wurde noch nicht gegen deine lokale Spielversion kompiliert oder im Spiel getestet. Einige Aufgaben sind laut Upstream noch nicht getestet bzw. unterstützt.