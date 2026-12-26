using System;
using System.Collections.Generic;
using BepInEx;
using UnityEngine;

namespace PlateUpStaff
{
    [BepInPlugin("de.cedrictsrb.plateupstaff", "PlateUp Staff", "0.1.0")]
    public sealed class StaffBotPlugin : BaseUnityPlugin
    {
        private readonly List<StaffAssignment> _staff = new List<StaffAssignment>();
        private bool _menuOpen;
        private Rect _window = new Rect(24, 24, 390, 330);
        private string _newName = "Mitarbeiter 1";
        private int _selectedRole;
        private string _status = "Prototyp: Menü und Zuweisungen";

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.F7))
                _menuOpen = !_menuOpen;
        }

        private void OnGUI()
        {
            if (!_menuOpen)
                return;

            _window = GUI.Window(771204, _window, DrawWindow, "PlateUp Staff");
        }

        private void DrawWindow(int windowId)
        {
            GUILayout.Label("Mitarbeiter-Verwaltung");
            GUILayout.Space(6);

            _newName = GUILayout.TextField(_newName, 24);
            string[] roles = { "Kellner", "Abwaschen", "Kochen" };
            _selectedRole = GUILayout.SelectionGrid(_selectedRole, roles, 3);

            if (GUILayout.Button("Mitarbeiter hinzufügen"))
            {
                if (_staff.Count < 8 && !string.IsNullOrWhiteSpace(_newName))
                {
                    _staff.Add(new StaffAssignment(_newName.Trim(), (StaffRole)_selectedRole));
                    _newName = "Mitarbeiter " + (_staff.Count + 1);
                    _status = "Zuweisung hinzugefügt.";
                }
                else
                {
                    _status = _staff.Count >= 8 ? "Maximal 8 Zuweisungen." : "Bitte einen Namen eingeben.";
                }
            }

            GUILayout.Space(8);
            for (int i = 0; i < _staff.Count; i++)
            {
                StaffAssignment assignment = _staff[i];
                GUILayout.BeginVertical("box");
                GUILayout.BeginHorizontal();
                GUILayout.Label(assignment.Name, GUILayout.Width(135));
                GUILayout.Label(roles[(int)assignment.Role]);
                if (GUILayout.Button(assignment.Enabled ? "Stop" : "Start", GUILayout.Width(55)))
                    assignment.Enabled = !assignment.Enabled;
                if (GUILayout.Button("X", GUILayout.Width(25)))
                {
                    _staff.RemoveAt(i);
                    i--;
                }
                GUILayout.EndHorizontal();

                int nextRole = GUILayout.SelectionGrid((int)assignment.Role, roles, 3);
                if (nextRole != (int)assignment.Role)
                    assignment.Role = (StaffRole)nextRole;
                GUILayout.EndVertical();
            }

            GUILayout.Space(6);
            GUILayout.Label(_status, GUI.skin.box);
            GUILayout.Label("Hinweis: Diese Version verwaltet nur Zuweisungen. Es werden noch keine Spielfiguren erzeugt oder Aufgaben ausgeführt.");
            GUI.DragWindow(new Rect(0, 0, 10000, 24));
        }
    }
}
