import type { Domain } from "./types";

export interface DomainInfo {
  id: Domain;
  name: string;
  weight: number;
  /** Tailwind classes for the badge. */
  badge: string;
}

/** NABP content outline, from page 1 of the study plan. */
export const DOMAINS: DomainInfo[] = [
  { id: "D1", name: "Foundational Knowledge", weight: 25, badge: "bg-sky-100 text-sky-800 ring-sky-200" },
  { id: "D2", name: "Medication Use Process", weight: 25, badge: "bg-violet-100 text-violet-800 ring-violet-200" },
  {
    id: "D3",
    name: "Person-Centered Assessment and Treatment Planning",
    weight: 40,
    badge: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
  { id: "D4", name: "Professional Practice", weight: 5, badge: "bg-amber-100 text-amber-800 ring-amber-200" },
  { id: "D5", name: "Pharmacy Management and Leadership", weight: 5, badge: "bg-rose-100 text-rose-800 ring-rose-200" },
];

export function domainInfo(id: Domain): DomainInfo {
  const found = DOMAINS.find((d) => d.id === id);
  if (!found) throw new Error(`Unknown domain ${id}`);
  return found;
}
