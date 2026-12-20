"use client";
import { usePlanner } from "@/lib/store";

export function OwnerInput() {
  const { state, update } = usePlanner();
  return (
    <div className="flex flex-col gap-gutter-xs border-t border-outline-variant pt-gutter-md">
      <label htmlFor="owner-input" className="font-sans text-label-lg text-on-surface">
        Ce carnet appartient à :
      </label>
      <input
        id="owner-input"
        type="text"
        value={state.ownerName}
        placeholder="Votre nom ou prénom…"
        onChange={(e) => update((d) => void (d.ownerName = e.target.value))}
      />
    </div>
  );
}
