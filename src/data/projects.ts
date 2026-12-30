export interface ProjectLink {
  label: string;
  href: string;
}

export type GameId = "monitor" | "guess" | "chip";
export type PictureId = "steps" | "relay" | "shelf" | "push" | "loop" | "drift" | "thoughts";

export interface Project {
  title: string;
  /** Two lines for the card. */
  short: string;
  /** The full description, opened on request. */
  body: string;
  links: readonly ProjectLink[];
  note?: string;
  tint: "peach" | "sage" | "sky" | "sand" | "lilac" | "rose";
  picture: PictureId;
  /** What the picture shows, for people who can't see it. */
  alt: string;
  game?: GameId;
}

/** Projects with a game behind their Play button. */
export const playable: readonly Project[] = [
  {
    title: "Defending against decomposition attacks",
    short: "Every step looks harmless on its own. Can a monitor spot what they add up to?",
    body: "A decomposition attack is split into steps that each look harmless on their own. A local monitor judges every step and a global monitor judges the whole action, with each turn saved to an append-only log and summarised, so the global monitor can look up any earlier turn by its id. The harness is built and there are no results yet.",
    links: [{ label: "Code", href: "https://github.com/kameshkanna/AIC" }],
    tint: "sage",
    picture: "steps",
    alt: "A robot watches five blocks arrive one at a time. Three of them turn out to belong together.",
    game: "monitor",
  },
  {
    title: "Turning activations into sentences, and back",
    short: "Reading what's inside a model: its numbers go into plain words, then back into numbers.",
    body: "A reproduction of Anthropic's natural language autoencoders on Qwen2.5-7B, trained on one H100 for about $35. One model describes a layer-20 activation in words, and a second rebuilds the activation from the description. Both are fine-tuned on 100k FineWeb documents, then the describer is trained with GRPO on reconstruction error. It only ever saw layer 20, yet layers 10–25 all reach Recall@10 above 0.40.",
    links: [
      { label: "Code", href: "https://github.com/kameshkanna/nla-train" },
      { label: "Model", href: "https://huggingface.co/Kameshr/nla-qwen2.5-7b-L20-av" },
      {
        label: "Post",
        href: "https://www.lesswrong.com/posts/tkiSQBuA8yj2tHNdv/exploring-generalization-in-nla-s",
      },
    ],
    tint: "peach",
    picture: "relay",
    alt: "One robot turns a grid of numbers into words, and another turns the words back into nearly the same grid.",
    game: "guess",
  },
  {
    title: "Running language models from CPU cache",
    short: "A model has to reread all of its weights for every word. Keep them on the chip and it writes much faster.",
    body: "A C++ runtime with AVX-512 kernels that pins a quantized model inside my laptop's L2 and L3 cache, on 2 MiB pages, and decodes from there. On the same 15M model it runs 4.3–7.4× as fast as llama.cpp, or 2.5–3.9× when both use ordinary 4 KiB pages. For a chat model too big to fit, I compressed SmolLM2-1.7B to 3.1 bits per weight with a Hadamard rotation and GPTQ. Its perplexity goes from 9.24 to 10.80.",
    links: [],
    note: "Code not public yet",
    tint: "sky",
    picture: "shelf",
    alt: "A robot runs to main memory and back for every word. Then the model shrinks to fit on the chip and the words stream out.",
    game: "chip",
  },
];

export const others: readonly Project[] = [
  {
    title: "Sizing steering vectors by layer",
    short: "Give every layer the same push and the early ones go flying while the late ones never notice. Size it to each layer and all of them move.",
    body: "Activation steering usually adds a vector of one fixed size at every layer, so its push fades as the residual stream grows: 57-fold from first layer to last in Llama-3.1-8B. Setting the size from each layer's mean norm keeps the relative push constant, and the vector can then be written into the weights at no inference cost. Mentored by David Africa, UK AI Security Institute.",
    links: [
      { label: "Code", href: "https://github.com/kameshkanna/actbak" },
      {
        label: "Post",
        href: "https://www.lesswrong.com/posts/JwQpzdk4kQsYdhg4N/calibrating-activation-vectors-using-norm",
      },
    ],
    tint: "lilac",
    picture: "push",
    alt: "Four robots, each as big as its layer's signal. The same push sends the first flying and leaves the last asleep. A push sized to each one tips all four equally.",
  },
  {
    title: "A looped mixture-of-experts GPT-2",
    short: "A small language model that sends each token through the same layers several times.",
    body: "A GPT-2-scale transformer trained from scratch that reuses its middle layers several times per forward pass, with latent attention and sparse experts. I tried three ways of letting it choose its own depth for each token, and wrote up why each one failed. Swapping attention for Mamba-2 paid off instead: 60% faster at 6,144 tokens of context, without a KV cache.",
    links: [
      { label: "Code", href: "https://github.com/kameshkanna/looped-moe-gpt2" },
      {
        label: "Report",
        href: "https://github.com/kameshkanna/looped-moe-gpt2/blob/main/docs/project_report.md",
      },
      { label: "Model", href: "https://huggingface.co/Kameshr/looped-moe-gpt2-reasoning" },
    ],
    tint: "sand",
    picture: "loop",
    alt: "A block runs three times round one loop of eight experts, waking two of them on each pass, then leaves.",
  },
  {
    title: "How models misremember conversations",
    short: "Asking models about their own long chats, and sorting what they get wrong.",
    body: "A harness that gives a model its own long conversation history through seven kinds of memory, asks it to recall facts, and sorts the mistakes: forgetting, inventing, or getting the details wrong. It covers nine models and three ways of summarising, on LongMemEval, and it's the basis of my ICML 2026 workshop paper.",
    links: [
      { label: "Code", href: "https://github.com/kameshkanna/episodic-log" },
      { label: "Paper", href: "https://openreview.net/forum?id=jbubbeAYYG" },
    ],
    tint: "rose",
    picture: "drift",
    alt: "A smiling face retold three times, each copy a little more wrong than the one before.",
  },
  {
    title: "Which language does a model think in?",
    short: "Give them an English prompt. Inside, Qwen reaches for Chinese words and Llama for English ones.",
    body: "An open reimplementation of Anthropic's Jacobian lens and global-workspace analysis for Hugging Face models, with the lens fitted on 1,000 prompts. Qwen2.5-7B surfaces Chinese tokens in its workspace layers and Llama-3.1-8B surfaces English ones, whichever language the prompt is in.",
    links: [{ label: "Code", href: "https://github.com/kameshkanna/jspace" }],
    tint: "sky",
    picture: "thoughts",
    alt: "Two robots with thought bubbles for the same English prompt. Qwen2.5-7B's words are Chinese; Llama-3.1-8B's are English.",
  },
];
