import { DecodedRole, ExtractedSkill, SkillCategory, SkillItem } from '../types';
import { normalizeSkillName } from '../utils/skillHelpers';

interface SkillRule {
  name: string;
  category: SkillCategory;
  patterns: RegExp[];
  canonical: string;
}

const SKILL_RULES: SkillRule[] = [
  // Deep Learning & Architectures
  {
    name: 'PyTorch',
    category: 'Deep Learning & Architectures',
    patterns: [/\bpytorch\b/i, /\btorch\b/i],
    canonical: 'PyTorch & Autograd Internals',
  },
  {
    name: 'Deep Learning',
    category: 'Deep Learning & Architectures',
    patterns: [/\bdeep learning\b/i, /\bneural network(s)?\b/i, /\bbackprop(agation)?\b/i, /\bgradient descent\b/i],
    canonical: 'Deep Learning & Optimization Foundations',
  },
  {
    name: 'Transformers',
    category: 'Deep Learning & Architectures',
    patterns: [/\btransformer(s)?\b/i, /\bself-attention\b/i, /\bmulti-head attention\b/i, /\battention mechanism\b/i],
    canonical: 'Transformers & Attention Mechanisms',
  },
  {
    name: 'LLMs & Fine-Tuning',
    category: 'Deep Learning & Architectures',
    patterns: [/\bllm(s)?\b/i, /\blarge language model(s)?\b/i, /\bfine-tun(e|ing)\b/i, /\blora\b/i, /\bpeft\b/i, /\brag\b/i, /\bretrieval-augmented\b/i],
    canonical: 'LLM Fine-Tuning & RAG Pipelines',
  },
  {
    name: 'TensorFlow / JAX',
    category: 'Deep Learning & Architectures',
    patterns: [/\btensorflow\b/i, /\bkeras\b/i, /\bjax\b/i],
    canonical: 'TensorFlow / JAX Modeling',
  },

  // Computer Vision & NLP
  {
    name: 'CNNs',
    category: 'Computer Vision & NLP',
    patterns: [/\bcnn(s)?\b/i, /\bconvolutional\b/i, /\bresnet\b/i, /\byolo\b/i, /\bobject detection\b/i],
    canonical: 'Convolutional Neural Networks (CNNs)',
  },
  {
    name: 'Vision Transformers',
    category: 'Computer Vision & NLP',
    patterns: [/\bvision transformer(s)?\b/i, /\bvit\b/i, /\bpatch embedding(s)?\b/i, /\bclip\b/i, /\bmultimodal\b/i],
    canonical: 'Vision Transformers (ViT) & Multimodal AI',
  },
  {
    name: 'Computer Vision',
    category: 'Computer Vision & NLP',
    patterns: [/\bcomputer vision\b/i, /\bopencv\b/i, /\bimage segmentation\b/i, /\bdiffusion\b/i],
    canonical: 'Computer Vision & Image Processing',
  },
  {
    name: 'NLP & Tokenization',
    category: 'Computer Vision & NLP',
    patterns: [/\bnlp\b/i, /\bnatural language\b/i, /\bhugging ?face\b/i, /\btokeniz(er|ation)\b/i, /\bembedding(s)?\b/i],
    canonical: 'NLP, Embeddings & Hugging Face Ecosystem',
  },

  // ML Systems & Backend
  {
    name: 'Python',
    category: 'ML Systems & Backend',
    patterns: [/\bpython\b/i, /\bnumpy\b/i, /\bpandas\b/i, /\bscikit-learn\b/i],
    canonical: 'Python, NumPy & Scientific Computing',
  },
  {
    name: 'API & Model Serving',
    category: 'ML Systems & Backend',
    patterns: [/\bfastapi\b/i, /\brest\b/i, /\bgrpc\b/i, /\bmodel serving\b/i, /\binference\b/i, /\bvllm\b/i, /\btriton\b/i],
    canonical: 'Model Serving & Inference APIs (FastAPI / gRPC)',
  },
  {
    name: 'TypeScript / Frontend',
    category: 'ML Systems & Backend',
    patterns: [/\breact\b/i, /\btypescript\b/i, /\bnext(\.js|js)?\b/i],
    canonical: 'Full-Stack AI Interfaces (React & TypeScript)',
  },

  // MLOps & Infrastructure
  {
    name: 'Docker & Containers',
    category: 'MLOps & Infrastructure',
    patterns: [/\bdocker\b/i, /\bkubernetes\b/i, /\bk8s\b/i, /\bcontainer(s|ization)?\b/i],
    canonical: 'Docker & Containerized ML Workflows',
  },
  {
    name: 'GPU & Performance',
    category: 'MLOps & Infrastructure',
    patterns: [/\bcuda\b/i, /\bgpu\b/i, /\bonnx\b/i, /\btensorrt\b/i, /\bquantization\b/i, /\bmixed precision\b/i],
    canonical: 'GPU Acceleration, Quantization & ONNX',
  },
  {
    name: 'Experiment Tracking & CI',
    category: 'MLOps & Infrastructure',
    patterns: [/\bmlops\b/i, /\bmlflow\b/i, /\bweights & biases\b/i, /\bwandb\b/i, /\bci\/cd\b/i, /\bevaluation\b/i],
    canonical: 'Experiment Tracking & Model Evaluation Pipelines',
  },
  {
    name: 'Cloud Platforms',
    category: 'MLOps & Infrastructure',
    patterns: [/\baws\b/i, /\bgcp\b/i, /\bazure\b/i, /\bsagemaker\b/i, /\bvertex ai\b/i],
    canonical: 'Cloud ML Infrastructure (AWS / GCP)',
  },

  // Data & Algorithms
  {
    name: 'Vector Databases',
    category: 'Data & Algorithms',
    patterns: [/\bvector\s*(db|database|search|store)\b/i, /\bfaiss\b/i, /\bpinecone\b/i, /\bqdrant\b/i, /\bchromadb\b/i, /\bpgvector\b/i],
    canonical: 'Vector Search & Retrieval Systems (FAISS / pgvector)',
  },
  {
    name: 'SQL & Data Pipelines',
    category: 'Data & Algorithms',
    patterns: [/\bsql\b/i, /\bpostgres(ql)?\b/i, /\bdata pipeline(s)?\b/i, /\betl\b/i, /\bdataset(s)?\b/i],
    canonical: 'Data Curation, SQL & Feature Pipelines',
  },
  {
    name: 'DSA & Linear Algebra',
    category: 'Data & Algorithms',
    patterns: [/\bdata structures\b/i, /\balgorithms\b/i, /\blinear algebra\b/i, /\bprobability\b/i, /\bstatistics\b/i],
    canonical: 'Algorithms, Linear Algebra & Probability',
  },

  // Research & Communication
  {
    name: 'Paper Implementation',
    category: 'Research & Communication',
    patterns: [/\bresearch paper(s)?\b/i, /\bliterature\b/i, /\barchitecture(s)?\b/i, /\bbenchmark(ing|s)?\b/i, /\bablation\b/i],
    canonical: 'Paper Reading, Ablations & Benchmarking',
  },
  {
    name: 'Technical Documentation',
    category: 'Research & Communication',
    patterns: [/\bdocumentation\b/i, /\brfc(s)?\b/i, /\btechnical writing\b/i, /\bcollaborat(e|ion)\b/i],
    canonical: 'Technical Writing & Cross-Team Collaboration',
  },
];

const SOFT_SKILL_CUES: { label: string; patterns: RegExp[] }[] = [
  { label: 'Research-to-Production Translation', patterns: [/\bproduction\b/i, /\bdeploy\b/i, /\bprototyp(e|ing)\b/i] },
  { label: 'Experimental Rigor & Ablation Analysis', patterns: [/\bablation\b/i, /\bevaluat(e|ion)\b/i, /\bmetric(s)?\b/i, /\bbenchmark/i] },
  { label: 'Cross-Functional Collaboration', patterns: [/\bcross-functional\b/i, /\bcollaborat/i, /\bteam\b/i] },
  { label: 'Clear Technical Writing & Documentation', patterns: [/\bdocument/i, /\bwriting\b/i, /\bcommunicate\b/i, /\bpresent/i] },
  { label: 'Ownership & Iterative Debugging', patterns: [/\bownership\b/i, /\bdebug/i, /\biterat/i] },
];

function findMatchingUserSkill(
  req: ExtractedSkill,
  userSkills: SkillItem[]
): SkillItem | undefined {
  const reqNorm = normalizeSkillName(req.name);
  const exact = userSkills.find((s) => normalizeSkillName(s.name) === reqNorm);
  if (exact) return exact;

  const reqTokens = req.name
    .toLowerCase()
    .split(/[\s/&(),-]+/)
    .filter((t) => t.length > 2);

  return userSkills.find((s) => {
    const sLower = s.name.toLowerCase();
    return reqTokens.some((tok) => sLower.includes(tok));
  });
}

function computeRoleComparison(
  technicalSkills: ExtractedSkill[],
  userSkills: SkillItem[]
): {
  overlapPercent: number;
  matchedSkills: string[];
  skillsToGrow: string[];
  untrackedSkills: string[];
} {
  const matchedSkills: string[] = [];
  const growingEntries: { name: string; priority: 'required' | 'preferred' }[] = [];
  const untrackedEntries: { name: string; priority: 'required' | 'preferred' }[] = [];

  let totalWeight = 0;
  let earnedWeight = 0;

  for (const req of technicalSkills) {
    const weight = req.priority === 'required' ? 1 : 0.5;
    totalWeight += weight;

    const userMatch = findMatchingUserSkill(req, userSkills);

    if (!userMatch) {
      untrackedEntries.push({ name: req.name, priority: req.priority });
    } else if (userMatch.currentLevel >= userMatch.targetLevel || userMatch.currentLevel >= 4) {
      matchedSkills.push(req.name);
      earnedWeight += weight;
    } else {
      growingEntries.push({ name: req.name, priority: req.priority });
      earnedWeight += weight * 0.5;
    }
  }

  const sortByRequirement = (
    entries: { name: string; priority: 'required' | 'preferred' }[]
  ): string[] => {
    const required = entries.filter((e) => e.priority === 'required').map((e) => e.name);
    const preferred = entries.filter((e) => e.priority === 'preferred').map((e) => e.name);
    return [...required, ...preferred];
  };

  const overlapPercent = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return {
    overlapPercent,
    matchedSkills,
    skillsToGrow: sortByRequirement(growingEntries),
    untrackedSkills: sortByRequirement(untrackedEntries),
  };
}

export function decodeJobDescription(
  jobTitle: string,
  company: string,
  seniority: 'Intern / Student' | 'Entry / New Grad' | 'Junior' | 'Mid-Level' | 'Senior',
  jdText: string,
  userSkills: SkillItem[]
): DecodedRole {
  const sentences = jdText.split(/(?<=[.!?\n])\s+/);

  // 1. Extract Technical Skills via Pattern Rules
  const extracted: ExtractedSkill[] = [];
  const foundNames = new Set<string>();

  for (const rule of SKILL_RULES) {
    let matchCount = 0;
    let snippet = '';

    for (const pattern of rule.patterns) {
      const globalPattern = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
      const matches = jdText.match(globalPattern);
      if (matches) {
        matchCount += matches.length;
        if (!snippet) {
          const matchSentence = sentences.find((s) => pattern.test(s));
          if (matchSentence) {
            snippet = matchSentence.trim().slice(0, 150) + (matchSentence.length > 150 ? '…' : '');
          }
        }
      }
    }

    if (matchCount > 0 && !foundNames.has(rule.canonical)) {
      foundNames.add(rule.canonical);

      const preferredKeywords = ['bonus', 'nice to have', 'plus', 'preferred', 'familiarity with', 'optional'];
      const lowerSnippet = snippet.toLowerCase();
      const isPreferred = preferredKeywords.some((pref) => lowerSnippet.includes(pref));

      extracted.push({
        id: `ext-${Date.now().toString(36)}-${extracted.length}`,
        name: rule.canonical,
        category: rule.category,
        priority: isPreferred ? 'preferred' : 'required',
        frequency: matchCount,
        contextSnippet: snippet || undefined,
        source: 'parsed',
      });
    }
  }

  // 2. Soft Skills Cues
  const detectedSoftSkills = SOFT_SKILL_CUES.filter((cue) =>
    cue.patterns.some((p) => p.test(jdText))
  ).map((c) => c.label);

  // 3. Extract Qualifications & Responsibilities directly from pasted text lines
  const qualifications: string[] = [];
  const responsibilities: string[] = [];

  for (const s of sentences) {
    const clean = s.replace(/^[-•*\d.)]+\s*/, '').trim();
    if (clean.length < 22 || clean.length > 240) continue;

    const lowerClean = clean.toLowerCase();
    if (
      lowerClean.includes('b.s.') ||
      lowerClean.includes('bachelor') ||
      lowerClean.includes('master') ||
      lowerClean.includes('degree') ||
      lowerClean.includes('experience with') ||
      lowerClean.includes('proficiency in') ||
      lowerClean.includes('familiarity with') ||
      lowerClean.includes('pursuing') ||
      lowerClean.includes('strong foundation')
    ) {
      if (qualifications.length < 5) qualifications.push(clean);
    } else if (
      lowerClean.includes('build') ||
      lowerClean.includes('train') ||
      lowerClean.includes('design') ||
      lowerClean.includes('implement') ||
      lowerClean.includes('develop') ||
      lowerClean.includes('optimize') ||
      lowerClean.includes('evaluate') ||
      lowerClean.includes('deploy') ||
      lowerClean.includes('research')
    ) {
      if (responsibilities.length < 5) responsibilities.push(clean);
    }
  }

  // 4. Extract verbatim technical keywords detected
  const keywordCandidates = [
    'PyTorch', 'Deep Learning', 'CNN', 'Transformer', 'Vision Transformer', 'ViT',
    'Attention', 'LLM', 'RAG', 'Fine-tuning', 'LoRA', 'Python', 'FastAPI', 'ONNX',
    'CUDA', 'Docker', 'Kubernetes', 'FAISS', 'Vector Search', 'Hugging Face',
    'Evaluation', 'Benchmarking', 'Linear Algebra', 'NumPy', 'TypeScript', 'React',
  ];
  const keywords = keywordCandidates.filter((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(jdText));

  // 5. Honest Local Matrix Comparison (Strictly comparing extracted skills vs userSkills)
  const { overlapPercent, matchedSkills, skillsToGrow, untrackedSkills } =
    computeRoleComparison(extracted, userSkills);

  const focusArea = untrackedSkills[0] || skillsToGrow[0] || 'Core ML Systems';
  const suggestedSprintGoal = `Focus your next sprint on ${focusArea} with a reproducible implementation and evaluation write-up.`;

  return {
    id: `role-${company.toLowerCase().replace(/[^a-z0-9]/g, '-') || 'custom'}-${Date.now().toString(36)}`,
    title: jobTitle.trim(),
    company: company.trim(),
    targetSeniority: seniority,
    location: 'Specified in JD / Remote or Hybrid',
    rawText: jdText,
    decodedAt: new Date().toISOString().split('T')[0],
    technicalSkills: extracted,
    softSkills: detectedSoftSkills,
    qualifications,
    responsibilities,
    keywords,
    overlapPercent,
    localComparison: {
      matchedSkills,
      skillsToGrow,
      untrackedSkills,
      methodologyNote:
        'Computed locally by matching extracted JD keywords against your self-assessed Skill Matrix. Edit extracted skills below to refine.',
    },
    suggestedSprintGoal,
  };
}

export function recomputeRoleOverlap(role: DecodedRole, userSkills: SkillItem[]): DecodedRole {
  const { overlapPercent, matchedSkills, skillsToGrow, untrackedSkills } =
    computeRoleComparison(role.technicalSkills, userSkills);

  return {
    ...role,
    overlapPercent,
    localComparison: {
      ...role.localComparison,
      matchedSkills,
      skillsToGrow,
      untrackedSkills,
    },
  };
}
