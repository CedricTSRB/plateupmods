using Kitchen;
using KitchenMods;
using UnityEngine;

namespace PlateUpStaff
{
    // Native PlateUp mod entry point. PlateUp discovers IModSystem implementations.
    public sealed class StaffMenuSystem : GenericSystemBase, IModSystem
    {
        private GameObject _overlayObject;

        protected override void Initialise()
        {
            base.Initialise();
            _overlayObject = new GameObject("PlateUpStaff_Menu");
            Object.DontDestroyOnLoad(_overlayObject);
            _overlayObject.AddComponent<StaffMenuOverlay>();
            Debug.Log("[PlateUp Staff] Loaded. Press F7 to open the staff panel.");
        }

        protected override void OnUpdate()
        {
            // The overlay handles F7 and the local assignment UI.
            // ECS gameplay actions are added only after the current game APIs
            // and player/input lifecycle are verified.
        }
    }
}