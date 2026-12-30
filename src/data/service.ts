export interface ServiceEntry {
  venue: string;
  detail: string;
}

export const reviewing: ServiceEntry[] = [
  { venue: "ICML 2026", detail: "Mechanistic Interpretability Workshop" },
  { venue: "ICML 2026", detail: "AI-MATH Workshop" },
  { venue: "ICML 2026", detail: "Failure Modes in Agentic AI Workshop" },
  { venue: "ICML 2026", detail: "SCALE Workshop" },
  { venue: "AAAI 2026", detail: "Shaping Responsible Synthetic Data Workshop" },
  { venue: "NeurIPS 2025", detail: "AI-MATH Workshop" },
];

export const grants: ServiceEntry[] = [
  {
    venue: "Lambda Labs Research Grant",
    detail: "$1,000 in GPU credits for interpretability research on mixture-of-experts models.",
  },
];
