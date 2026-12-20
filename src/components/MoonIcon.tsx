import type { MoonType } from "@/lib/types";

/** Pastille de phase de lune en SVG (aquarelle minimaliste). */
export function MoonIcon({ type, size = 18, className = "" }: { type: MoonType; size?: number; className?: string }) {
  const r = 9;
  const c = 10;
  let lit: React.ReactNode;
  switch (type) {
    case "full":
      lit = <circle cx={c} cy={c} r={r} fill="currentColor" />;
      break;
    case "first_quarter":
      lit = <path d={`M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} Z`} fill="currentColor" />;
      break;
    case "last_quarter":
      lit = <path d={`M ${c} ${c - r} A ${r} ${r} 0 0 0 ${c} ${c + r} Z`} fill="currentColor" />;
      break;
    default:
      lit = null;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" className={className} aria-hidden="true">
      <circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth="1.25" opacity={type === "new" ? 1 : 0.55} />
      {type === "new" && <circle cx={c} cy={c} r={r - 2.5} fill="currentColor" opacity="0.25" />}
      {lit}
    </svg>
  );
}
