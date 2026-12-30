export interface WritingPost {
  title: string;
  summary: string;
  date: string;
  url: string;
}

export const writing: WritingPost[] = [
  {
    title: "Exploring Generalization in NLA's",
    summary:
      "Reproducing Anthropic's natural language autoencoders on Qwen2.5-7B, then testing how far they generalize beyond the layer they were trained on.",
    date: "2026-06-25",
    url: "https://www.lesswrong.com/posts/tkiSQBuA8yj2tHNdv/exploring-generalization-in-nla-s",
  },
  {
    title: "Calibrating Activation Vectors using Norm",
    summary:
      "Why hand-tuned steering strength fails as residual norms grow with depth, and how to derive it from each layer's norm instead.",
    date: "2026-06-12",
    url: "https://www.lesswrong.com/posts/JwQpzdk4kQsYdhg4N/calibrating-activation-vectors-using-norm",
  },
];
