export interface EducationEntry {
  institution: string;
  degree: string;
  location: string;
  period: string;
  note?: string;
}

export interface ExperienceEntry {
  role: string;
  org: string;
  location: string;
  period: string;
  bullets: string[];
  href?: string;
}

export const education: EducationEntry[] = [
  {
    institution: "University College London",
    degree: "MSc Machine Learning",
    location: "London, UK",
    period: "Sep 2026 – Aug 2027",
    note: "Statistical NLP, Generative AI, Probabilistic and Unsupervised Learning (Gatsby Unit), Bayesian Deep Learning, High-Performance Computing.",
  },
  {
    institution: "Sathyabama Institute of Science and Technology",
    degree: "BEng Computer Science (AI and ML)",
    location: "Chennai, India",
    period: "Sep 2022 – May 2026",
    note: "First Class with Distinction.",
  },
];

export const experience: ExperienceEntry[] = [
  {
    role: "Researcher, Multi-Agent Security",
    org: "Witt Lab, UCL (Christian Schroeder de Witt's group)",
    href: "https://wittlab.ai",
    location: "London, UK",
    period: "Nov 2026 – Present",
    bullets: [
      "Building a benchmark for multi-agent security, and working on multi-agent collusion with Carissa Cullen (University of Oxford), who mentors me.",
      "Developing deterministic, memory-supported monitors that defend against decomposition attacks, where a harmful goal is split into harmless-looking steps.",
    ],
  },
  {
    role: "Postgraduate Teaching Assistant",
    org: "UCL, COMP0188 Deep Representations and Learning",
    location: "London, UK",
    period: "Nov 2026 – Present",
    bullets: ["Assist with lectures, teach the labs and grade coursework for postgraduate students."],
  },
  {
    role: "Machine Learning Contractor",
    org: "Shipd by Datacurve (YC W24)",
    location: "Remote",
    period: "Feb 2026 – Sep 2026",
    bullets: [
      "Solved predictive-modelling and algorithmic challenges, with prize money for top-tier results.",
    ],
  },
  {
    role: "Machine Learning Intern",
    org: "Glance",
    location: "Bengaluru, India",
    period: "Feb 2026 – Jul 2026",
    bullets: [
      "Doubled retrieval metrics over a catalog of millions of items by reimplementing recent embedding techniques.",
      "Trained a cold-start recommendation ranker, distilling human-annotator and LLM-judge signals into a cross-encoder for users with no history.",
      "Compared SPLADE, ColBERT and CLIP on more than 1,000 fashion queries. Rewriting catalog fields as plain prose helped most, raising NDCG@10 by 3.7–8.0 points, and SPLADE beat ColBERT with an index 7–17× smaller.",
      "Designed an LLM-as-judge pipeline to evaluate recommendations and reduce false positives.",
      "Cut ColBERT MaxSim evaluation from more than 19 hours to 7.3 minutes by replacing a Python loop with a vectorized GPU reduce.",
    ],
  },
  {
    role: "Research Fellow",
    org: "AI Safety Camp, with Ihor Kendiukhov",
    location: "Remote",
    period: "Jan 2026 – Mar 2026",
    bullets: [
      "Designed and evaluated hierarchical and parallel monitoring pipelines for agentic systems, with scaling experiments across models of different capability.",
    ],
  },
  {
    role: "Independent Interpretability Researcher",
    org: "Mentored by David Africa, UK AI Security Institute",
    location: "Remote",
    period: "Nov 2025 – Feb 2026",
    bullets: [
      "Embedded steering vectors permanently into model weights, removing the inference-time overhead of activation steering, and evaluated them on eight models with HarmBench and ClearHarm.",
      "Mapped the residual stream of Qwen2.5-3B, found semantic submanifolds of about 5–6 dimensions, and designed steering operators that avoid the 20× norm collapse of additive steering.",
    ],
  },
  {
    role: "Research Intern",
    org: "IIIT Hyderabad",
    location: "Hyderabad, India",
    period: "May 2025 – Oct 2025",
    bullets: [
      "Worked on Universal Semantic Representations: generating coherent sentences from abstract syntactic and semantic structures.",
      "Worked on controlled image-to-text generation for scientific images.",
    ],
  },
  {
    role: "Machine Learning Intern",
    org: "Co-build.tech",
    location: "Remote",
    period: "Dec 2024 – Jan 2025",
    bullets: [
      "Improved semantic retrieval query performance by 25% with better document embeddings, and automated the mapping of legal clause dependencies.",
    ],
  },
];
