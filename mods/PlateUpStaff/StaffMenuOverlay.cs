using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace PlateUpStaff
{
    public sealed class StaffMenuOverlay : MonoBehaviour
    {
        private sealed class Assignment
        {
            public string Name;
            public int Role;
            public bool Enabled = true;
        }

        private readonly List<Assignment> _staff = new List<Assignment>();
        private bool _open;
        private Rect _window = new Rect(40, 40, 460, 500);
        private string _newName = "Mitarbeiter 1";
        private int _newRole;
        private string _status = "Bereit";
        private static readonly string[] Roles = { "Kellner", "Abwaschen", "Kochen" };

        private string ConfigPath
        {
            get { return Path.Combine(Application.persistentDataPath, "PlateUpStaff.txt"); }
        }

        private void Awake()
        {
            Load();
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.F7))
                _open = !_open;
        }

        private void OnGUI()
        {
            if (_open)
                _window = GUI.Window(771204, _window, DrawWindow, "PlateUp Staff");
        }

        private void DrawWindow(int id)
        {
            GUILayout.Label("Mitarbeiter-Verwaltung");
            GUILayout.Label("F7 schließt dieses Fenster.");
            GUILayout.Space(8);
            _newName = GUILayout.TextField(_newName, 24);
            _newRole = GUILayout.SelectionGrid(_newRole, Roles, 3);

            if (GUILayout.Button("Mitarbeiter hinzufügen"))
            {
                if (_staff.Count >= 8) _status = "Maximal 8 Mitarbeiter.";
                else if (String.IsNullOrWhiteSpace(_newName)) _status = "Bitte einen Namen eingeben.";
                else
                {
                    _staff.Add(new Assignment { Name = _newName.Trim(), Role = _newRole });
                    _newName = "Mitarbeiter " + (_staff.Count + 1);
                    Save();
                    _status = "Mitarbeiter gespeichert.";
                }
            }

            GUILayout.Space(10);
            for (int i = 0; i < _staff.Count; i++)
            {
                Assignment item = _staff[i];
                GUILayout.BeginVertical("box");
                GUILayout.BeginHorizontal();
                item.Name = GUILayout.TextField(item.Name, 24, GUILayout.Width(145));
                if (GUILayout.Button(item.Enabled ? "Pausieren" : "Starten", GUILayout.Width(82)))
                    item.Enabled = !item.Enabled;
                if (GUILayout.Button("Entfernen", GUILayout.Width(82)))
                {
                    _staff.RemoveAt(i--);
                    Save();
                    GUILayout.EndHorizontal();
                    GUILayout.EndVertical();
                    continue;
                }
                GUILayout.EndHorizontal();

                int role = GUILayout.SelectionGrid(item.Role, Roles, 3);
                if (role != item.Role) item.Role = role;
                GUILayout.EndVertical();
            }

            if (GUI.changed) Save();
            GUILayout.Space(8);
            GUILayout.Label(_status, GUI.skin.box);
            GUILayout.Label("Testfassung: Dieses Menü speichert Zuweisungen. Es erzeugt noch keine Spielfiguren und führt noch keine Aufgaben aus.");
            GUI.DragWindow(new Rect(0, 0, 10000, 24));
        }

        private void Load()
        {
            try
            {
                if (!File.Exists(ConfigPath)) return;
                foreach (string line in File.ReadAllLines(ConfigPath))
                {
                    string[] parts = line.Split('|');
                    int role;
                    bool enabled;
                    if (parts.Length != 3 || !Int32.TryParse(parts[1], out role) ||
                        role < 0 || role >= Roles.Length || !Boolean.TryParse(parts[2], out enabled))
                        continue;
                    _staff.Add(new Assignment { Name = parts[0], Role = role, Enabled = enabled });
                    if (_staff.Count == 8) break;
                }
            }
            catch (Exception ex)
            {
                Debug.LogWarning("[PlateUp Staff] Config load failed: " + ex.Message);
            }
        }

        private void Save()
        {
            try
            {
                List<string> lines = new List<string>();
                foreach (Assignment item in _staff)
                {
                    string safeName = (item.Name ?? "").Replace("|", "").Replace("\r", "").Replace("\n", "");
                    lines.Add(safeName + "|" + item.Role + "|" + item.Enabled);
                }
                File.WriteAllLines(ConfigPath, lines.ToArray());
            }
            catch (Exception ex)
            {
                _status = "Speichern fehlgeschlagen: " + ex.Message;
            }
        }
    }
}