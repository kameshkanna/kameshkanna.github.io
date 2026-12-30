export interface NowEntry {
  title: string;
  detail: string;
  href?: string;
}

export const profile = {
  name: "Kamesh R",
  email: "kamesh.kanna.26@ucl.ac.uk",
  location: "London, UK",
  description:
    "Kamesh R is an AI safety and mechanistic interpretability researcher, doing an MSc in Machine Learning at UCL in London.",
  statement: "AI safety and mechanistic interpretability researcher",
  bio: [
    "I research multi-agent collusion, monitors that defend against decomposition attacks, and activation steering in language models. I'm doing an MSc in Machine Learning at UCL in London.",
    "Lately I've also been working on low-bit inference, fitting quantized models into the cache of an ordinary laptop CPU.",
    "I'm Tamil, from Chennai, and I follow Liverpool FC obsessively.",
  ],
  links: {
    github: "https://github.com/kameshkanna",
    huggingface: "https://huggingface.co/Kameshr",
    scholar: "https://scholar.google.co.in/citations?user=9TREU28AAAAJ",
    linkedin: "https://www.linkedin.com/in/kamesh-r/",
    lesswrong: "https://www.lesswrong.com/users/kamesh-r",
    twitter: "https://twitter.com/edkamesh",
  },
} as const;

export const now: NowEntry[] = [
  {
    title: "Witt Lab",
    detail:
      "Working with Carissa Cullen on multi-agent collusion and a benchmark for multi-agent security, in Christian Schroeder de Witt's group at UCL.",
    href: "https://wittlab.ai",
  },
  {
    title: "Teaching at UCL",
    detail:
      "Postgraduate teaching assistant for COMP0188, Deep Representations and Learning. I assist with lectures, teach the labs and grade coursework.",
  },
  {
    title: "Looking for",
    detail: "Part-time research now, and a full-time role from June 2027.",
  },
];
