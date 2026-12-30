export interface Publication {
  title: string;
  authorsBefore: string;
  authorsAfter: string;
  venue: string;
  year: number;
  finding: string;
  href: string;
}

export const AUTHOR_NAME = "Kamesh R";

export const publications: Publication[] = [
  {
    title: "Global PIQA: Evaluating Commonsense Reasoning Across 100+ Languages and Cultures",
    authorsBefore: "Tyler A. Chang, Catherine Arnett, … ",
    authorsAfter: ", … (380 authors)",
    venue: "NeurIPS 2026, Evaluations & Datasets Track",
    year: 2026,
    finding:
      "A commonsense benchmark written by hand by native speakers. Models do well overall but fall behind in lower-resource languages.",
    href: "https://arxiv.org/abs/2510.24081",
  },
  {
    title:
      "Conversational Hallucination Drift: An Episodic Retrieval Framework and Error Taxonomy for Long-Term Memory Evaluation",
    authorsBefore: "",
    authorsAfter: "*, P Sivadhanushya* (*equal contribution)",
    venue: "ICML 2026, Workshop on Failure Modes in Agentic AI",
    year: 2026,
    finding:
      "Models confabulate about past conversations even when the right answer is already in context, so better retrieval alone won't fix agent memory.",
    href: "https://openreview.net/forum?id=jbubbeAYYG",
  },
  {
    title:
      "Indian Grammatical Tradition-Inspired Universal Semantic Representation Bank (USR Bank 1.0)",
    authorsBefore:
      "Soma Paul, Sukhada, Bidisha Bhattacharjee, Kumari Riya, Sashank Tatavolu, ",
    authorsAfter: ", Isma Anwar, Pratibha Rani",
    venue: "IJCNLP-AACL 2025, BHASHA Workshop",
    year: 2025,
    finding:
      "A multi-layered, text-level semantic representation built on principles from the Indian grammatical tradition.",
    href: "https://aclanthology.org/2025.bhasha-1.2/",
  },
  {
    title:
      "Probing Reasoning Flaws and Safety Hierarchies with Chain-of-Thought Difference Amplification",
    authorsBefore: "",
    authorsAfter: "",
    venue: "NeurIPS 2025, LLM Evaluation Workshop",
    year: 2025,
    finding:
      "A logit-steering method that amplifies the effect of a model's chain of thought, to expose reasoning flaws that standard benchmarks miss.",
    href: "https://openreview.net/forum?id=mLbqX4Z6Pu",
  },
];
