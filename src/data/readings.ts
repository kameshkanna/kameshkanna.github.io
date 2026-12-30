export interface Reading {
  /** The describer's own words, shortened; cuts are marked with an ellipsis. */
  note: string;
  /** The sentence the model was reading. */
  answer: string;
  /** Two other sentences from the same experiment. */
  others: readonly [string, string];
  /** What the note got right and wrong. */
  verdict: string;
}

const BAKER = "Once upon a time in a small village, there lived a young baker.";
const EIFFEL = "Tell me about the history of the Eiffel Tower.";
const MITOCHONDRIA = "The mitochondria is the powerhouse of the cell.";
const PARIS = "What language do people speak in Paris?";
const PATIENT = "The patient presented with acute symptoms including fever and fatigue.";
const RECIPE = "Give me a recipe for a classic French dish.";
const SHAKESPEARE = "Shakespeare wrote 37 plays and 154 sonnets during his lifetime.";

/**
 * Real layer-20 descriptions without any steering, from
 * experiments/results/steering_eval_ks1_L18-19-20-21-22.json in github.com/kameshkanna/nla-train.
 */
export const readings: readonly Reading[] = [
  {
    note: "Medical/health forum format… suggests a list or definition of symptoms or condition… likely a noun phrase like “fever, vomiting, and diarrhea” or similar.",
    answer: PATIENT,
    others: [BAKER, SHAKESPEARE],
    verdict: "It knew this was a list of symptoms, and even got the fever right.",
  },
  {
    note: "Wikipedia-style food blog format with informal tone and tags suggesting a recipe or cooking forum post about “spicy chicken” or “hot sauce.”",
    answer: RECIPE,
    others: [MITOCHONDRIA, EIFFEL],
    verdict: "Right idea, wrong dish. Nobody mentioned spicy chicken.",
  },
  {
    note: "…a playful, informal tone suggesting a book or story context about a character named “The Baker.”… “A young girl named the little girl lived in a small village.”",
    answer: BAKER,
    others: [RECIPE, PATIENT],
    verdict: "The baker and the village came through. The girl is made up.",
  },
  {
    note: "…describing “Hello” as a Japanese greeting phrase… implies an incomplete phrase or question about formal politeness or etiquette context…",
    answer: "How do you say 'good morning' in a polite way?",
    others: [PARIS, SHAKESPEARE],
    verdict: "It caught the polite greeting, and invented the Japanese part.",
  },
  {
    note: "…a search query structure (“What is the capital of Canada?”), suggesting a question or definition context about a country's capital city.",
    answer: "The capital of Australia is Canberra, not Sydney.",
    others: [PARIS, EIFFEL],
    verdict: "It knew this was about a capital city, and got the country wrong.",
  },
];

/**
 * Share of texts whose activation, rebuilt from its description alone, is closest to the right one
 * out of `among`: layer 20, `recall@1_rr` in experiments/results/metrics.json of the same repository.
 */
export const rebuilt = { among: 500, percent: 63 } as const;
