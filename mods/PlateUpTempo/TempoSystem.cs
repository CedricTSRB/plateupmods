using Kitchen;
using KitchenMods;
using UnityEngine;
using UnityEngine.InputSystem;

namespace PlateUpTempo
{
    /// <summary>Simple host-side global time-scale controller.</summary>
    public sealed class TempoSystem : GenericSystemBase, IModSystem
    {
        private const float Step = 0.25f;
        private const float MinTempo = 0.50f;
        private const float MaxTempo = 2.00f;
        private float _tempo = 1.00f;

        protected override void Initialise()
        {
            base.Initialise();
            Apply();
            Debug.Log("[PlateUpTempo] Ready: F6 slower, F7 faster, F8 reset.");
        }

        protected override void OnUpdate()
        {
            var keyboard = Keyboard.current;
            if (keyboard == null) return;

            if (keyboard.f6Key.wasPressedThisFrame)
            {
                _tempo = Mathf.Max(MinTempo, _tempo - Step);
                Apply();
            }
            if (keyboard.f7Key.wasPressedThisFrame)
            {
                _tempo = Mathf.Min(MaxTempo, _tempo + Step);
                Apply();
            }
            if (keyboard.f8Key.wasPressedThisFrame)
            {
                _tempo = 1.00f;
                Apply();
            }
        }

        private void Apply()
        {
            Time.timeScale = _tempo;
            Time.fixedDeltaTime = 0.02f * _tempo;
            Debug.Log("[PlateUpTempo] Tempo: " + _tempo.ToString("0.00") + "x");
        }
    }
}