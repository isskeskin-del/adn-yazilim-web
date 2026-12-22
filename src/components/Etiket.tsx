import type { ReactNode } from "react";
export function Etiket({ no, children, as: Tag = "p" }: { no?: string; children: ReactNode; as?: "p" | "h2" | "span" }) {
  return <Tag className="etiket">{no ? `${no} — ` : null}{children}</Tag>;
}
