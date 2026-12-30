export interface SkillGroup {
  area: string;
  tools: string;
}

export const skills: readonly SkillGroup[] = [
  {
    area: "Post-training and scaling",
    tools:
      "PyTorch, JAX, TRL (SFT, GRPO), LoRA, Unsloth, DeepSpeed, vLLM, Modal, Weights & Biases, Hugging Face, quantization and quantization-aware training, distillation",
  },
  {
    area: "Performance",
    tools: "C++, AVX-512, memory-bandwidth analysis, vectorized GPU kernels in PyTorch",
  },
  {
    area: "Retrieval and evaluation",
    tools:
      "SPLADE, ColBERT, CLIP, embedding models, cross-encoder ranking, LLM-as-judge, ablation design, NDCG, MAP, MRR",
  },
  {
    area: "Interpretability and control",
    tools: "Activation steering, residual-stream and Jacobian-lens analysis, AI control monitors",
  },
  {
    area: "Languages and data",
    tools: "Python, C++, SQL, Git, Linux, NumPy, SciPy, pandas, scikit-learn",
  },
  { area: "Spoken", tools: "Tamil (native), English (fluent)" },
];
