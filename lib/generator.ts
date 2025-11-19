export type GeneratorOptions = {
  topic: string;
  audience: string;
  tone: 'professional' | 'casual' | 'technical' | 'inspirational';
  slideCount: number; // 3..20
  includeNotes: boolean;
};

export type GeneratedDeck = {
  title: string;
  outline: string[];
  slides: { title: string; bullets: string[]; notes?: string }[];
};

const TONES: Record<GeneratorOptions['tone'], { prefix: string; bulletVerb: string }> = {
  professional: { prefix: 'In this presentation, we will', bulletVerb: 'Discuss' },
  casual: { prefix: "Let's", bulletVerb: 'Chat about' },
  technical: { prefix: 'We will dive into', bulletVerb: 'Explore' },
  inspirational: { prefix: 'Together, we will', bulletVerb: 'Highlight' },
};

function titleCase(input: string): string {
  return input
    .trim()
    .replace(/[_\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/(^|\s)\S/g, (t) => t.toUpperCase());
}

function splitTopicIntoKeywords(topic: string): string[] {
  const cleaned = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const stopwords = new Set(['the', 'and', 'of', 'a', 'to', 'in', 'for', 'on', 'with', 'an', 'by', 'at', 'from', 'how']);
  return cleaned
    .split(' ')
    .filter((w) => w && !stopwords.has(w))
    .slice(0, 10);
}

function generateOutline(options: GeneratorOptions): string[] {
  const keywords = splitTopicIntoKeywords(options.topic);
  const intro = 'Introduction';
  const outro = 'Conclusion & Next Steps';
  const middleCount = Math.max(1, options.slideCount - 2);

  if (keywords.length === 0) {
    const generic = Array.from({ length: middleCount }, (_, i) => `Key Point ${i + 1}`);
    return [intro, ...generic, outro];
  }

  const baseTopics = keywords.slice(0, middleCount);
  // If fewer keywords than needed, pad with derivatives
  while (baseTopics.length < middleCount) {
    const seed = keywords[baseTopics.length % keywords.length] || 'Insight';
    baseTopics.push(`Deep Dive: ${titleCase(seed)}`);
  }

  return [intro, ...baseTopics.map(titleCase), outro];
}

function generateBullets(sectionTitle: string, tone: GeneratorOptions['tone'], audience: string): string[] {
  const { bulletVerb } = TONES[tone];
  const a = audience || 'general audience';
  const stem = sectionTitle.replace(/^(Introduction|Conclusion.*)$/i, '').trim();

  if (/^Introduction$/i.test(sectionTitle)) {
    return [
      `${bulletVerb} the goal of this talk`,
      `Why it matters for ${a}`,
      'What you will take away',
    ];
  }

  if (/^Conclusion/i.test(sectionTitle)) {
    return [
      'Recap the key insights',
      'Actionable next steps',
      `Further resources for ${a}`,
    ];
  }

  return [
    `${bulletVerb} the basics of ${stem || sectionTitle}`,
    `Show practical examples for ${a}`,
    'Common pitfalls and tips',
  ];
}

function generateNotes(sectionTitle: string, tone: GeneratorOptions['tone']): string {
  const { prefix } = TONES[tone];
  return `${prefix.toLowerCase()} focus on "${sectionTitle}" and connect it back to the main objective. Keep it concise and audience-centric.`;
}

export function generateDeck(options: GeneratorOptions): GeneratedDeck {
  const slideCount = Math.min(20, Math.max(3, Math.round(options.slideCount)));
  const outline = generateOutline({ ...options, slideCount });
  const title = titleCase(options.topic || 'Untitled Presentation');

  const slides = outline.map((section) => ({
    title: section === 'Introduction' ? `${title}` : section,
    bullets: generateBullets(section, options.tone, options.audience),
    notes: options.includeNotes ? generateNotes(section, options.tone) : undefined,
  }));

  return { title, outline, slides };
}
