using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace KitchenAIKitchenAssistant
{
    internal sealed class AssistantOverlay : MonoBehaviour
    {
        private sealed class Recipe
        {
            public string Name;
            public string Category;
            public string Summary;
            public string[] Ingredients;
            public string[] Steps;
            public string Tip;
        }

        private readonly List<Recipe> recipes = new List<Recipe>
        {
            new Recipe
            {
                Name = "Salat",
                Category = "Hauptgerichte",
                Summary = "Ein schnelles Gericht ohne Kochzeit.",
                Ingredients = new[] { "Salat", "Tomate (optional)" },
                Steps = new[] { "Salatkopf zerkleinern.", "Optional Tomate zerkleinern.", "Salat und gewünschte Tomate auf einem Teller anrichten.", "Bestellung servieren." },
                Tip = "Tomate nur hinzufügen, wenn die Bestellung sie verlangt."
            },
            new Recipe
            {
                Name = "Burger",
                Category = "Hauptgerichte",
                Summary = "Patty braten und mit einem Burgerbrötchen kombinieren.",
                Ingredients = new[] { "Rohes Patty", "Burgerbrötchen" },
                Steps = new[] { "Rohes Patty auf dem Herd garen (Standard-Herd: etwa 2 Sekunden).", "Gegartes Patty mit dem Burgerbrötchen kombinieren.", "Nur die bestellten Extras ergänzen.", "Burger auf einem Teller servieren." },
                Tip = "Bei der Standardvariante ist das Patty schnell fertig. Behalte es im Blick, damit es nicht anbrennt."
            },
            new Recipe
            {
                Name = "Pizza",
                Category = "Hauptgerichte",
                Summary = "Teig, Tomatensauce und Käse vorbereiten; Pizza backen und portionieren.",
                Ingredients = new[] { "Mehl", "Wasser", "Öl", "Tomaten", "Käse" },
                Steps = new[] { "Mehl kneten oder mit Wasser zu Teig kombinieren.", "Teig mit Öl zur Pizzabasis kombinieren.", "Tomaten zweimal schneiden, um Tomatensauce herzustellen.", "Käse schneiden.", "Pizzabasis mit Sauce und anschließend Käse belegen.", "Pizza backen (Standard-Herd: etwa 8 Sekunden; der Startofen läuft schneller).", "Pizza portionieren und die vier Stücke servieren." },
                Tip = "Die Pizza liefert vier Portionen. Extras wie Pilze oder Zwiebeln müssen vor dem Backen auf die Pizza."
            }
        };

        private bool visible;
        private Rect windowRect = new Rect(24, 80, 440, 520);
        private Vector2 recipeScroll;
        private Vector2 stepScroll;
        private string search = "";
        private int selected = -1;
        private GUIStyle titleStyle;
        private GUIStyle sectionStyle;
        private GUIStyle bodyStyle;
        private GUIStyle mutedStyle;

        public void Toggle() { visible = !visible; }

        private void OnGUI()
        {
            if (!visible) return;
            BuildStyles();
            windowRect = GUI.Window(741206, windowRect, DrawWindow, "PLATEUP!  /  KITCHEN ASSISTANT");
        }

        private void BuildStyles()
        {
            if (titleStyle != null) return;
            titleStyle = new GUIStyle(GUI.skin.label) { fontSize = 17, fontStyle = FontStyle.Bold, normal = { textColor = new Color(0.94f, 0.82f, 0.48f) } };
            sectionStyle = new GUIStyle(GUI.skin.label) { fontSize = 13, fontStyle = FontStyle.Bold, normal = { textColor = new Color(0.94f, 0.82f, 0.48f) } };
            bodyStyle = new GUIStyle(GUI.skin.label) { wordWrap = true, fontSize = 12, normal = { textColor = new Color(0.94f, 0.93f, 0.86f) } };
            mutedStyle = new GUIStyle(bodyStyle) { fontSize = 10, normal = { textColor = new Color(0.68f, 0.68f, 0.62f) } };
        }

        private void DrawWindow(int id)
        {
            GUILayout.BeginVertical();
            GUILayout.Label("Dein Helfer für Rezepte und Küchenabläufe", mutedStyle);
            GUILayout.Space(8);
            GUILayout.BeginHorizontal();
            GUILayout.Label("REZEPTBIBLIOTHEK", sectionStyle);
            GUILayout.FlexibleSpace();
            if (GUILayout.Button("Schließen", GUILayout.Width(76))) visible = false;
            GUILayout.EndHorizontal();

            search = GUILayout.TextField(search ?? "", GUILayout.Height(26));
            GUILayout.Space(6);

            var filtered = recipes.Where(r => string.IsNullOrEmpty(search)
                || r.Name.IndexOf(search, StringComparison.OrdinalIgnoreCase) >= 0
                || r.Category.IndexOf(search, StringComparison.OrdinalIgnoreCase) >= 0).ToList();

            GUILayout.BeginHorizontal();
            GUILayout.BeginVertical(GUILayout.Width(145));
            recipeScroll = GUILayout.BeginScrollView(recipeScroll, GUILayout.Height(360));
            foreach (var recipe in filtered)
            {
                var index = recipes.IndexOf(recipe);
                var old = GUI.backgroundColor;
                if (selected == index) GUI.backgroundColor = new Color(0.55f, 0.42f, 0.18f);
                if (GUILayout.Button(recipe.Name, GUILayout.Height(34))) selected = index;
                GUI.backgroundColor = old;
            }
            GUILayout.EndScrollView();
            GUILayout.EndVertical();

            GUILayout.BeginVertical();
            if (selected >= 0 && selected < recipes.Count)
                DrawRecipe(recipes[selected]);
            else
            {
                GUILayout.Label("Willkommen in deiner Küche!", titleStyle);
                GUILayout.Space(8);
                GUILayout.Label("Wähle links ein Rezept aus, um Zutaten, Zubereitung und einen kurzen Küchen-Tipp zu sehen.", bodyStyle);
                GUILayout.Space(10);
                GUILayout.Label("Tipp: Mit F6 kannst du diese Hilfe jederzeit öffnen oder schließen.", mutedStyle);
            }
            GUILayout.EndVertical();
            GUILayout.EndHorizontal();

            GUILayout.FlexibleSpace();
            GUILayout.Label("Version 0.1.0  •  Offline-Rezeptguide  •  F6 zum Öffnen", mutedStyle);
            GUILayout.EndVertical();
            GUI.DragWindow(new Rect(0, 0, 10000, 24));
        }

        private void DrawRecipe(Recipe recipe)
        {
            stepScroll = GUILayout.BeginScrollView(stepScroll, GUILayout.Height(360));
            GUILayout.Label(recipe.Name, titleStyle);
            GUILayout.Label(recipe.Summary, mutedStyle);
            GUILayout.Space(10);
            GUILayout.Label("ZUTATEN", sectionStyle);
            foreach (var ingredient in recipe.Ingredients)
                GUILayout.Label("• " + ingredient, bodyStyle);
            GUILayout.Space(10);
            GUILayout.Label("ZUBEREITUNG", sectionStyle);
            for (var i = 0; i < recipe.Steps.Length; i++)
                GUILayout.Label((i + 1) + ". " + recipe.Steps[i], bodyStyle);
            GUILayout.Space(10);
            GUILayout.Label("KÜCHEN-TIPP", sectionStyle);
            GUILayout.Label(recipe.Tip, bodyStyle);
            GUILayout.EndScrollView();
        }
    }
}
