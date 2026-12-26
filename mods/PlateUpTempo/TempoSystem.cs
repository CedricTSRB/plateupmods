using Kitchen;
using KitchenMods;
using UnityEngine;
using UnityEngine.InputSystem;

namespace PlateUpTempo
{
    /// <summary>
    /// Small host-side gameplay tweak: adjust the global simulation speed.
    /// F6 slows down, F7 speeds up, and F8 restores normal speed.
    /// </summary>
    public sealed class TempoSystem : GenericSystemBase, IModSystem
    {
        private const float Step = 0.25f;
        private const float MinTempo = 0.50f;
        private const float MaxTempo = 2.00f;
        private const float NormalFixedDeltaTime = 0.02f;

        private float _tempo = 1.00f;

        protected override void Initialise()
        {
            base.Initialise();
            ApplyTempo();
            Debug.Log("[PlateUpTempo] Loaded. F6 = slower, F7 = faster, F8 = reset.");
        }

        protected override void OnUpdate()
        {
            Keyboard keyboard = Keyboard.current;
            if (keyboard == null)
                return;

            if (keyboard.f6Key.wasPressedThisFrame)
            {
                _tempo = Mathf.Max(MinTempo, _tempo - Step);
                ApplyTempo();
            }

            if (keyboard.f7Key.wasPressedThisFrame)
            {
                _tempo = Mathf.Min(MaxTempo, _tempo + Step);
                ApplyTempo();
            }

            if (keyboard.f8Key.wasPressedThisFrame)
            {
                _tempo = 1.00f;
                ApplyTempo();
            }
        }

        private void ApplyTempo()
        {
            Time.timeScale = _tempo;
            Time.fixedDeltaTime = NormalFixedDeltaTime * _tempo;
            Debug.Log("[PlateUpTempo] Game speed: " + _tempo.ToString("0.00") + "x");
        }
    }
}