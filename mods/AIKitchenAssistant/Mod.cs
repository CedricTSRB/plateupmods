using KitchenLib;
using KitchenMods;
using System.Reflection;
using UnityEngine;

namespace KitchenAIKitchenAssistant
{
    public sealed class Mod : BaseMod, IModSystem
    {
        public const string MOD_GUID = "CedricTSRB.PlateUp.AIKitchenAssistant";
        public const string MOD_NAME = "AI Kitchen Assistant";
        public const string MOD_VERSION = "0.1.0";
        public const string MOD_AUTHOR = "CedricTSRB";
        public const string MOD_GAMEVERSION = ">=1.1.3";

        private static AssistantOverlay overlay;

        public Mod()
            : base(MOD_GUID, MOD_NAME, MOD_AUTHOR, MOD_VERSION, MOD_GAMEVERSION, Assembly.GetExecutingAssembly())
        {
        }

        protected override void OnInitialise()
        {
            Debug.Log("[AI Kitchen Assistant] Initialising v" + MOD_VERSION);
            var host = new GameObject("AIKitchenAssistantOverlay");
            Object.DontDestroyOnLoad(host);
            overlay = host.AddComponent<AssistantOverlay>();
        }

        protected override void OnUpdate()
        {
            if (overlay != null && Input.GetKeyDown(KeyCode.F6))
                overlay.Toggle();
        }

        protected override void OnPostActivate(KitchenMods.Mod mod)
        {
            Debug.Log("[AI Kitchen Assistant] Ready. Press F6 to open the kitchen guide.");
        }
    }
}
