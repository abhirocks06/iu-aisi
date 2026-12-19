export const RESEARCH_CATEGORIES = [
  'All',
  'Technical Safety',
  'Governance',
  'Geopolitics & Security',
  'Economics & Society',
  'Ethics',
]

export const AFFILIATED_AUTHORS = new Set(['Calum McNamara'])

export const researchEntries = [
  {
    id: 'goal-directedness-lm-agents',
    title:
      'A Behavioural and Representational Evaluation of Goal-Directedness in Language Model Agents',
    authors: [
      'Raghu Arghal',
      'Fade Chen',
      'Niall Dalton',
      'Evgenii Kortukov',
      'Calum McNamara',
      'Angelos Nalmpantis',
      'Moksh Nirvaan',
      'Gabriele Sarti',
      'Mario Giulianelli',
    ],
    venue: 'Proceedings of the 43rd International Conference on Machine Learning (ICML)',
    year: '2026',
    summary: 'Develops a framework for interpreting the goals pursued by AI systems.',
    categories: ['Technical Safety'],
    status: 'Published',
    type: 'ICML',
    href: 'https://arxiv.org/abs/2602.08964',
    section: 'publications',
    approved: true,
  },
  {
    id: 'emergent-alignment-ethical-personas',
    title: 'Emergent Alignment and the Projectability of Ethical Personas',
    authors: [
      'Guillermo Del Pinal',
      'Youngchan Lee',
      'Calum McNamara',
      'Alejandro Pérez Carballo',
    ],
    year: '2026',
    summary: 'Presents empirical evidence of emergent alignment in large language models.',
    categories: ['Technical Safety', 'Ethics'],
    status: 'Preprint · Under review',
    type: 'Preprint',
    href: 'https://arxiv.org/abs/2606.09475',
    section: 'publications',
    approved: true,
  },
  {
    id: 'off-switch-game',
    title: 'A paper on the Off-switch Game',
    authors: ['Calum McNamara'],
    summary:
      'Establishes a generalization of the original Off-switch Game result concerning AI alignment.',
    categories: ['Technical Safety'],
    status: 'Under review',
    type: 'Under review',
    section: 'in-progress',
    approved: false,
  },
  {
    id: 'goal-representations-llms',
    title: 'A paper on goal-representations in Large Language Models',
    authors: [
      'Raghu Arghal',
      'Niall Dalton',
      'Guillermo Del Pinal',
      'Calum McNamara',
      'Mario Giulianelli',
    ],
    summary:
      'Examines how belief-like and desire-like representations shape model behavior.',
    categories: ['Technical Safety'],
    status: 'In progress',
    type: 'In progress',
    section: 'in-progress',
    approved: false,
  },
]
