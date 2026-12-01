import {
  ActivityLogEntry,
  AppState,
  DecodedRole,
  InterviewQuestion,
  ProofItem,
  SkillItem,
  SprintPlan,
  UserProfile,
} from '../types';

const todayIso = new Date().toISOString().split('T')[0];

function offsetDate(days: number): string {
  const d = new Date(Date.now() + days * 86400000);
  return d.toISOString().split('T')[0];
}

export const initialProfile: UserProfile = {
  name: 'Lavanya Gupta',
  email: 'lavanya.gupta@student.edu',
  headline: 'Engineering student · Aspiring AI Engineer',
  primaryGoal: 'Become an AI Engineer',
  currentFocus: 'Deep Learning, CNNs, Transformers and Vision Transformers',
  targetRole: 'AI / Machine Learning Engineer',
  dreamCompany: 'Applied AI Labs & Research Teams',
  targetTimeline: '90-Day AI Engineering Readiness Plan',
  experienceLevel: 'Engineering Student',
  weeklyHoursCommitment: 16,
  onboardingCompleted: true,
};

export const initialSkills: SkillItem[] = [
  {
    id: 'skill-dl',
    name: 'Deep Learning & Optimization Foundations',
    category: 'Deep Learning & Architectures',
    currentLevel: 4,
    targetLevel: 5,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 2,
    suggestedAction: 'Review AdamW weight decay dynamics, gradient clipping, and mixed-precision stability.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-pytorch',
    name: 'PyTorch & Autograd Internals',
    category: 'Deep Learning & Architectures',
    currentLevel: 4,
    targetLevel: 4,
    gap: 0,
    priority: 'Aligned',
    verifiedEvidenceCount: 2,
    suggestedAction: 'Write custom autograd functions and profile DataLoader worker bottlenecks.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-transformers',
    name: 'Transformers & Attention Mechanisms',
    category: 'Deep Learning & Architectures',
    currentLevel: 3,
    targetLevel: 5,
    gap: 2,
    priority: 'Critical',
    verifiedEvidenceCount: 1,
    suggestedAction: 'Implement scaled dot-product multi-head attention, RoPE, and KV-caching from scratch.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-cnns',
    name: 'Convolutional Neural Networks (CNNs)',
    category: 'Computer Vision & NLP',
    currentLevel: 4,
    targetLevel: 4,
    gap: 0,
    priority: 'Aligned',
    verifiedEvidenceCount: 1,
    suggestedAction: 'Compare residual skip connections and depthwise separable convolutions on benchmark splits.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-vit',
    name: 'Vision Transformers (ViT) & Multimodal AI',
    category: 'Computer Vision & NLP',
    currentLevel: 2,
    targetLevel: 4,
    gap: 2,
    priority: 'Critical',
    verifiedEvidenceCount: 1,
    suggestedAction: 'Build a clean ViT patch-embedding classifier and compare inductive bias vs ResNet on small datasets.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-rag',
    name: 'LLM Fine-Tuning & RAG Pipelines',
    category: 'Deep Learning & Architectures',
    currentLevel: 3,
    targetLevel: 4,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 2,
    suggestedAction: 'Add automated retrieval recall@k and faithfulness evaluation checks to Research AI.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-python',
    name: 'Python, NumPy & Scientific Computing',
    category: 'ML Systems & Backend',
    currentLevel: 4,
    targetLevel: 5,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 3,
    suggestedAction: 'Practice vectorized einsum operations and memory-efficient tensor broadcasting.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-serving',
    name: 'Model Serving & Inference APIs (FastAPI / gRPC)',
    category: 'ML Systems & Backend',
    currentLevel: 3,
    targetLevel: 4,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 2,
    suggestedAction: 'Implement async request batching and structured latency logging on inference endpoints.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-docker',
    name: 'Docker & Containerized ML Workflows',
    category: 'MLOps & Infrastructure',
    currentLevel: 3,
    targetLevel: 4,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 1,
    suggestedAction: 'Write multi-stage GPU-ready Dockerfiles with reproducible pinned dependencies.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-gpu',
    name: 'GPU Acceleration, Quantization & ONNX',
    category: 'MLOps & Infrastructure',
    currentLevel: 2,
    targetLevel: 4,
    gap: 2,
    priority: 'Critical',
    verifiedEvidenceCount: 0,
    suggestedAction: 'Export a trained ViT/CNN model to ONNX Runtime and benchmark FP16 vs INT8 latency.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-vector',
    name: 'Vector Search & Retrieval Systems (FAISS / pgvector)',
    category: 'Data & Algorithms',
    currentLevel: 3,
    targetLevel: 4,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 1,
    suggestedAction: 'Benchmark HNSW vs IVF-PQ recall/latency tradeoffs in Research AI.',
    lastUpdated: todayIso,
  },
  {
    id: 'skill-papers',
    name: 'Paper Reading, Ablations & Benchmarking',
    category: 'Research & Communication',
    currentLevel: 3,
    targetLevel: 4,
    gap: 1,
    priority: 'Moderate',
    verifiedEvidenceCount: 2,
    suggestedAction: 'Write structured ablation tables for every Vision Transformer experiment.',
    lastUpdated: todayIso,
  },
];

export const initialDecodedRoles: DecodedRole[] = [
  {
    id: 'role-ai-engineer-applied',
    title: 'AI Engineer — Deep Learning & Multimodal Systems',
    company: 'Applied AI Engineering Track',
    targetSeniority: 'Entry / New Grad',
    location: 'Hybrid / Remote',
    decodedAt: offsetDate(-2),
    rawText: `We are seeking an AI Engineer to build, evaluate, and deploy deep learning systems spanning computer vision and transformer-based reasoning workflows.

Responsibilities:
- Design, train, and evaluate deep learning architectures including CNNs, Transformers, and Vision Transformers (ViT) in PyTorch.
- Build reliable retrieval-augmented generation (RAG) pipelines and vector search systems with clear evaluation benchmarks.
- Wrap trained models in low-latency Python / FastAPI inference services and containerize workloads with Docker.
- Profile GPU inference bottlenecks, experiment with quantization / ONNX export, and track ablation results systematically.

Requirements:
- Pursuing or completed a B.S./M.S. in Computer Science, AI, or related engineering field.
- Strong foundation in Python, PyTorch, linear algebra, and deep learning optimization.
- Hands-on project portfolio demonstrating end-to-end training, evaluation, and model serving.
- Preferred: Familiarity with CUDA profiling, mixed precision training, and technical paper implementation.`,
    technicalSkills: [
      {
        id: 'ext-1',
        name: 'PyTorch & Autograd Internals',
        category: 'Deep Learning & Architectures',
        priority: 'required',
        frequency: 2,
        contextSnippet: 'Design, train, and evaluate deep learning architectures in PyTorch.',
        source: 'parsed',
      },
      {
        id: 'ext-2',
        name: 'Transformers & Attention Mechanisms',
        category: 'Deep Learning & Architectures',
        priority: 'required',
        frequency: 2,
        contextSnippet: 'Spanning computer vision and transformer-based reasoning workflows.',
        source: 'parsed',
      },
      {
        id: 'ext-3',
        name: 'Vision Transformers (ViT) & Multimodal AI',
        category: 'Computer Vision & NLP',
        priority: 'required',
        frequency: 2,
        contextSnippet: 'Including CNNs, Transformers, and Vision Transformers (ViT).',
        source: 'parsed',
      },
      {
        id: 'ext-4',
        name: 'Convolutional Neural Networks (CNNs)',
        category: 'Computer Vision & NLP',
        priority: 'required',
        frequency: 1,
        contextSnippet: 'Including CNNs, Transformers, and Vision Transformers.',
        source: 'parsed',
      },
      {
        id: 'ext-5',
        name: 'LLM Fine-Tuning & RAG Pipelines',
        category: 'Deep Learning & Architectures',
        priority: 'required',
        frequency: 1,
        contextSnippet: 'Build reliable retrieval-augmented generation (RAG) pipelines.',
        source: 'parsed',
      },
      {
        id: 'ext-6',
        name: 'Model Serving & Inference APIs (FastAPI / gRPC)',
        category: 'ML Systems & Backend',
        priority: 'required',
        frequency: 2,
        contextSnippet: 'Wrap trained models in low-latency Python / FastAPI inference services.',
        source: 'parsed',
      },
      {
        id: 'ext-7',
        name: 'GPU Acceleration, Quantization & ONNX',
        category: 'MLOps & Infrastructure',
        priority: 'preferred',
        frequency: 2,
        contextSnippet: 'Preferred: Familiarity with CUDA profiling, mixed precision, and ONNX export.',
        source: 'parsed',
      },
    ],
    softSkills: [
      'Research-to-Production Translation',
      'Experimental Rigor & Ablation Analysis',
      'Clear Technical Writing & Documentation',
    ],
    qualifications: [
      'Pursuing or completed a B.S./M.S. in Computer Science, AI, or related engineering field.',
      'Strong foundation in Python, PyTorch, linear algebra, and deep learning optimization.',
      'Hands-on project portfolio demonstrating end-to-end training, evaluation, and model serving.',
    ],
    responsibilities: [
      'Design, train, and evaluate deep learning architectures including CNNs, Transformers, and Vision Transformers (ViT) in PyTorch.',
      'Build reliable retrieval-augmented generation (RAG) pipelines and vector search systems with clear evaluation benchmarks.',
      'Wrap trained models in low-latency Python / FastAPI inference services and containerize workloads with Docker.',
      'Profile GPU inference bottlenecks, experiment with quantization / ONNX export, and track ablation results systematically.',
    ],
    keywords: ['PyTorch', 'Deep Learning', 'CNN', 'Transformer', 'Vision Transformer', 'ViT', 'RAG', 'FastAPI', 'Docker', 'ONNX', 'CUDA'],
    overlapPercent: 64,
    localComparison: {
      matchedSkills: ['PyTorch & Autograd Internals', 'Convolutional Neural Networks (CNNs)'],
      skillsToGrow: [
        'Transformers & Attention Mechanisms',
        'Vision Transformers (ViT) & Multimodal AI',
        'LLM Fine-Tuning & RAG Pipelines',
        'Model Serving & Inference APIs (FastAPI / gRPC)',
        'GPU Acceleration, Quantization & ONNX',
      ],
      untrackedSkills: [],
      methodologyNote:
        'Computed locally by matching parsed JD requirements against your self-assessed Skill Matrix.',
    },
    suggestedSprintGoal:
      'Implement a Vision Transformer (ViT) classifier with ONNX inference benchmarking and document ablation findings.',
  },
];

export const initialSprintPlan: SprintPlan = {
  id: 'sprint-ai-30day',
  title: 'Transformers, ViT & Inference Readiness Sprint',
  duration: '30-day',
  description:
    'Focused 30-day engineering plan closing priority gaps in Transformers, Vision Transformers (ViT), and ONNX inference optimization.',
  targetRole: 'AI / Machine Learning Engineer',
  startDate: offsetDate(-7),
  targetEndDate: offsetDate(23),
  isActive: true,
  phases: [
    {
      id: 'phase-1',
      name: 'Week 1: Attention Mechanics & Transformer Blocks',
      description: 'Solidify mathematical and code-level fluency in self-attention, positional encoding, and normalization.',
      weekNumber: 1,
      tasks: [
        {
          id: 'task-1-1',
          title: 'Implement Multi-Head Self-Attention from scratch in PyTorch',
          description: 'Build causal and bidirectional attention masks with unit tests verifying tensor shapes and gradient flow.',
          category: 'Deep Learning & Architectures',
          skillRef: 'skill-transformers',
          priority: 'High',
          dueDate: offsetDate(-4),
          estimatedHours: 4,
          completed: true,
          completedAt: offsetDate(-4),
          dayNumber: 3,
          deliverableType: 'code',
        },
        {
          id: 'task-1-2',
          title: 'Compare CNN vs Transformer inductive biases on CIFAR-10',
          description: 'Run controlled training sweeps comparing a ResNet baseline against patch-attention blocks.',
          category: 'Computer Vision & NLP',
          skillRef: 'skill-cnns',
          priority: 'Medium',
          dueDate: offsetDate(-1),
          estimatedHours: 4,
          completed: true,
          completedAt: offsetDate(-1),
          dayNumber: 6,
          deliverableType: 'experiment',
        },
      ],
    },
    {
      id: 'phase-2',
      name: 'Week 2: Vision Transformers (ViT) Implementation',
      description: 'Bridge the Vision Transformer gap with patch embeddings, fine-tuning, and attention map visualizations.',
      weekNumber: 2,
      tasks: [
        {
          id: 'task-2-1',
          title: 'Build ViT Patch Embedding & Class Token Encoder in PyTorch',
          description: 'Implement 2D patch extraction, learnable positional embeddings, and Pre-LN transformer blocks.',
          category: 'Computer Vision & NLP',
          skillRef: 'skill-vit',
          priority: 'High',
          dueDate: todayIso,
          estimatedHours: 5,
          completed: false,
          dayNumber: 8,
          deliverableType: 'code',
          resourceLink: 'https://arxiv.org/abs/2010.11929',
        },
        {
          id: 'task-2-2',
          title: 'Visualize ViT Attention Rollout maps on sample images',
          description: 'Extract attention weights across heads and overlay spatial focus heatmaps to inspect failure modes.',
          category: 'Computer Vision & NLP',
          skillRef: 'skill-vit',
          priority: 'High',
          dueDate: todayIso,
          estimatedHours: 3,
          completed: false,
          dayNumber: 10,
          deliverableType: 'experiment',
        },
        {
          id: 'task-2-3',
          title: 'Add retrieval recall@k evaluation suite to Research AI',
          description: 'Measure chunking strategy and embedding model impact on paper citation accuracy.',
          category: 'Deep Learning & Architectures',
          skillRef: 'skill-rag',
          priority: 'Medium',
          dueDate: offsetDate(4),
          estimatedHours: 4,
          completed: false,
          dayNumber: 14,
          deliverableType: 'experiment',
        },
      ],
    },
    {
      id: 'phase-3',
      name: 'Week 3: Inference Optimization & Serving',
      description: 'Address GPU/ONNX gap and strengthen FastAPI + Docker deployment fluency.',
      weekNumber: 3,
      tasks: [
        {
          id: 'task-3-1',
          title: 'Export trained ViT model to ONNX & benchmark FP32 vs INT8',
          description: 'Measure p50/p95 inference latency and top-1 accuracy delta before and after dynamic quantization.',
          category: 'MLOps & Infrastructure',
          skillRef: 'skill-gpu',
          priority: 'High',
          dueDate: offsetDate(10),
          estimatedHours: 5,
          completed: false,
          dayNumber: 18,
          deliverableType: 'deployment',
        },
        {
          id: 'task-3-2',
          title: 'Containerize FastAPI inference service for MEMOIR embeddings',
          description: 'Add typed Pydantic schemas, health checks, and reproducible multi-stage Dockerfile.',
          category: 'ML Systems & Backend',
          skillRef: 'skill-serving',
          priority: 'Medium',
          dueDate: offsetDate(14),
          estimatedHours: 4,
          completed: false,
          dayNumber: 21,
          deliverableType: 'deployment',
        },
      ],
    },
    {
      id: 'phase-4',
      name: 'Week 4: Evidence Synthesis & Technical Walkthroughs',
      description: 'Consolidate results in Proof Vault and rehearse technical explanations.',
      weekNumber: 4,
      tasks: [
        {
          id: 'task-4-1',
          title: 'Write ViT vs CNN empirical ablation report for Proof Vault',
          description: 'Document dataset size sensitivity, augmentation impact, and inference speed tradeoffs.',
          category: 'Research & Communication',
          skillRef: 'skill-papers',
          priority: 'Medium',
          dueDate: offsetDate(19),
          estimatedHours: 3,
          completed: false,
          dayNumber: 26,
          deliverableType: 'writeup',
        },
        {
          id: 'task-4-2',
          title: 'Complete 3 timed Deep Learning & ML System design drills',
          description: 'Practice explaining attention complexity O(N²) and RAG evaluation in Interview Lab.',
          category: 'Research & Communication',
          skillRef: 'skill-transformers',
          priority: 'High',
          dueDate: offsetDate(22),
          estimatedHours: 3,
          completed: false,
          dayNumber: 30,
          deliverableType: 'interview',
        },
      ],
    },
  ],
};

export const initialProofs: ProofItem[] = [
  {
    id: 'proof-research-ai',
    title: 'Research AI',
    type: 'Project',
    description:
      'Academic literature synthesis and paper exploration assistant enabling semantic search across research PDFs, citation-grounded Q&A, and structured methodology comparisons.',
    repoUrl: 'https://github.com/lavanyagupta/research-ai',
    completionDate: offsetDate(-14),
    skillsLinked: [
      'Transformers & Attention Mechanisms',
      'LLM Fine-Tuning & RAG Pipelines',
      'Vector Search & Retrieval Systems (FAISS / pgvector)',
      'Python, NumPy & Scientific Computing',
    ],
    outcome: 'Section-aware PDF chunking pipeline with grounded citation tracing across multi-paper queries.',
    status: 'completed',
    featured: true,
  },
  {
    id: 'proof-memoir',
    title: 'MEMOIR',
    type: 'Project',
    description:
      'Personal multimodal memory and context workspace built to index notes, visual snapshots, and reflections using dense embeddings for natural-language recall.',
    repoUrl: 'https://github.com/lavanyagupta/memoir',
    completionDate: offsetDate(-25),
    skillsLinked: [
      'Deep Learning & Optimization Foundations',
      'Model Serving & Inference APIs (FastAPI / gRPC)',
      'Python, NumPy & Scientific Computing',
    ],
    outcome: 'Unified retrieval schema supporting fast semantic lookup across personal notes and media metadata.',
    status: 'completed',
    featured: true,
  },
  {
    id: 'proof-interview-ai',
    title: 'InterviewAI',
    type: 'Project',
    description:
      'Structured technical and behavioral interview practice workspace that guides candidates through domain prompts, timing discipline, and rubric-based self-review.',
    repoUrl: 'https://github.com/lavanyagupta/interview-ai',
    completionDate: offsetDate(-38),
    skillsLinked: [
      'Model Serving & Inference APIs (FastAPI / gRPC)',
      'Docker & Containerized ML Workflows',
      'Python, NumPy & Scientific Computing',
    ],
    outcome: 'Modular evaluation workflow separating prompt delivery, answer capture, and structured review criteria.',
    status: 'completed',
    featured: true,
  },
  {
    id: 'proof-vit-scratch',
    title: 'Vision Transformer (ViT) & CNN Comparative Study',
    type: 'Technical Writeup',
    description:
      'PyTorch implementation of patch-based self-attention blocks alongside a ResNet baseline to analyze inductive bias, data efficiency, and training dynamics.',
    repoUrl: 'https://github.com/lavanyagupta/vit-from-scratch',
    completionDate: offsetDate(-5),
    skillsLinked: [
      'PyTorch & Autograd Internals',
      'Convolutional Neural Networks (CNNs)',
      'Vision Transformers (ViT) & Multimodal AI',
      'Paper Reading, Ablations & Benchmarking',
    ],
    outcome: 'Documented accuracy and convergence curves across varying patch sizes and augmentation schedules.',
    status: 'in_progress',
    featured: false,
  },
];

export const initialQuestions: InterviewQuestion[] = [
  {
    id: 'q-vit-cnn',
    question:
      'How do Vision Transformers (ViT) differ from Convolutional Neural Networks (CNNs) in inductive bias, and how does that affect training on small vs. large datasets?',
    roleCategory: 'Computer Vision & Architectures',
    type: 'technical',
    difficulty: 'Intermediate',
    relatedSkills: ['Convolutional Neural Networks (CNNs)', 'Vision Transformers (ViT) & Multimodal AI'],
    starFramework: {
      situation:
        'Choosing a visual backbone for a domain-specific dataset where labeled training examples are limited compared to ImageNet-scale corpora.',
      task:
        'Compare spatial inductive biases, data efficiency, and global context modeling between CNNs and Vision Transformers.',
      action:
        'Explain that CNNs bake in translation equivariance and locality via sliding kernels, letting them generalize well with fewer samples. ViTs split images into fixed patches (e.g. 16×16), linearly project them, add positional embeddings, and apply global self-attention from layer 1—lacking spatial locality bias until learned from data. On smaller datasets, mitigate by pretraining on large corpora, using strong augmentation (RandAugment, Mixup), or adopting hybrid conv-stem / hierarchical architectures (Swin, ConvNeXt).',
      result:
        'Enables principled backbone selection instead of defaulting blindly to larger parameter counts.',
      engineeringTradeoffs:
        'Quadratic O(N²) attention cost vs patch count when scaling image resolution; pure ViT vs CNN-stem hybrid.',
      pitfallsToAvoid:
        'Claiming ViTs always beat CNNs regardless of dataset scale, or forgetting how patch size governs sequence length N.',
    },
    answerGuidance:
      'Anchor your explanation in locality, translation equivariance, patch tokenization, and pretraining scale.',
    status: 'practicing',
    rating: 4,
    rubric: { clarity: 4, technicalDepth: 4, tradeoffs: 3 },
    practiceHistory: [
      {
        id: 'ps-1',
        date: offsetDate(-2),
        durationSeconds: 245,
        selfScore: 4,
        note: 'Covered locality well; tighten explanation of quadratic token scaling with higher resolutions.',
      },
    ],
    lastPracticed: offsetDate(-2),
  },
  {
    id: 'q-attention-scaling',
    question:
      'Walk through Scaled Dot-Product Attention. Why do we divide by √d_k, and how does Multi-Head Attention improve representation capacity?',
    roleCategory: 'Deep Learning Theory',
    type: 'technical',
    difficulty: 'Foundational',
    relatedSkills: ['Transformers & Attention Mechanisms', 'Deep Learning & Optimization Foundations'],
    starFramework: {
      situation:
        'Evaluating core transformer equations during an AI Engineering technical deep dive.',
      task:
        'Derive softmax(QK^T / √d_k)V and explain both numerical stability and multi-head subspaces.',
      action:
        'Assuming Q and K components have zero mean and unit variance, their dot product has variance d_k. For large d_k, large magnitudes push softmax into flat regions with vanishingly small gradients; dividing by √d_k restores unit variance. Multi-head attention projects Q, K, V into h lower-dimensional subspaces in parallel so separate heads can attend to syntactic, positional, or semantic relations simultaneously before concatenating.',
      result:
        'Demonstrates rigorous mathematical intuition rather than memorized buzzwords.',
      engineeringTradeoffs:
        'Memory bandwidth bottleneck of attention matrices during autoregressive decoding; mitigating via FlashAttention or Grouped-Query Attention (GQA).',
      pitfallsToAvoid:
        'Confusing d_model with d_k (= d_model / num_heads), or skipping the gradient-saturation reason for scaling.',
    },
    answerGuidance:
      'Explain variance of dot products explicitly and connect scaling directly to softmax gradient saturation.',
    status: 'mastered',
    rating: 5,
    rubric: { clarity: 5, technicalDepth: 5, tradeoffs: 4 },
    practiceHistory: [
      {
        id: 'ps-2',
        date: offsetDate(-4),
        durationSeconds: 190,
        selfScore: 5,
        note: 'Clean derivation including unit variance proof.',
      },
    ],
    lastPracticed: offsetDate(-4),
  },
  {
    id: 'q-rag-design',
    question:
      'In a paper-analysis system like Research AI, how would you diagnose and fix poor answer quality caused by retrieval errors vs. generation errors?',
    roleCategory: 'Applied AI Systems',
    type: 'system_design',
    difficulty: 'Intermediate',
    relatedSkills: ['LLM Fine-Tuning & RAG Pipelines', 'Vector Search & Retrieval Systems (FAISS / pgvector)'],
    starFramework: {
      situation:
        'Users report inaccurate summaries or missing citations when querying multi-page technical PDFs.',
      task:
        'Isolate whether failures originate in document ingestion, vector retrieval, or synthesis, and design repeatable evaluation checks.',
      action:
        '1) Decouple evaluation into Retrieval (Recall@k, MRR against golden passage pairs) vs Generation (groundedness/faithfulness given oracle context). 2) Inspect chunking boundaries—tables, equations, and section headers often split poorly with fixed token windows; switch to structure-aware chunking + hybrid BM25 + dense retrieval + cross-encoder reranking. 3) Enforce strict citation spans and abstention when context relevance falls below threshold.',
      result:
        'Turns subjective prompt tweaking into measurable component-level debugging.',
      engineeringTradeoffs:
        'Cross-encoder reranking latency vs top-k precision; chunk overlap size vs index bloat.',
      pitfallsToAvoid:
        'Changing system prompts before checking whether the right passage was even in the top-k retrieved context.',
    },
    answerGuidance:
      'Reference your real work on Research AI and stress separating retrieval metrics from generation metrics.',
    status: 'practicing',
    rating: 4,
    rubric: { clarity: 4, technicalDepth: 4, tradeoffs: 4 },
    practiceHistory: [],
  },
  {
    id: 'q-behavioural-project',
    question:
      'Tell me about a technical bottleneck or unexpected failure you encountered while building one of your AI projects (Research AI, MEMOIR, or InterviewAI) and how you resolved it.',
    roleCategory: 'Engineering Ownership',
    type: 'behavioural',
    difficulty: 'Foundational',
    relatedSkills: ['Paper Reading, Ablations & Benchmarking', 'Model Serving & Inference APIs (FastAPI / gRPC)'],
    starFramework: {
      situation:
        'While building Research AI, dense embeddings alone struggled on exact algorithm names, equation symbols, and acronym-heavy queries.',
      task:
        'Improve retrieval precision on domain-specific terminology without degrading conversational query recall.',
      action:
        'Logged failing queries into a small 40-question evaluation set, measured baseline Recall@5, and introduced hybrid retrieval combining lexical BM25 scores with dense semantic vectors via Reciprocal Rank Fusion alongside section-aware PDF parsing.',
      result:
        'Eliminated missed acronym matches on the evaluation set and established a repeatable regression check before future pipeline edits.',
      engineeringTradeoffs:
        'Slightly higher index complexity in exchange for reliable keyword + semantic coverage.',
      pitfallsToAvoid:
        'Speaking vaguely without explaining how you measured the improvement.',
    },
    answerGuidance:
      'Keep Situation/Task concise (25%) and spend 60% on concrete diagnostic actions and measurable verification.',
    status: 'saved',
    practiceHistory: [],
  },
];

export const initialActivityLog: ActivityLogEntry[] = [
  {
    id: 'act-1',
    date: offsetDate(-4),
    type: 'task_completed',
    summary: 'Completed: Implement Multi-Head Self-Attention from scratch in PyTorch',
    hours: 4,
  },
  {
    id: 'act-2',
    date: offsetDate(-4),
    type: 'interview_practiced',
    summary: 'Practiced Scaled Dot-Product Attention (Self-score: 5/5)',
    hours: 0.5,
  },
  {
    id: 'act-3',
    date: offsetDate(-2),
    type: 'role_decoded',
    summary: 'Decoded role: AI Engineer — Deep Learning & Multimodal Systems',
  },
  {
    id: 'act-4',
    date: offsetDate(-2),
    type: 'interview_practiced',
    summary: 'Practiced ViT vs CNN inductive bias comparison (Self-score: 4/5)',
    hours: 0.5,
  },
  {
    id: 'act-5',
    date: offsetDate(-1),
    type: 'task_completed',
    summary: 'Completed: Compare CNN vs Transformer inductive biases on CIFAR-10',
    hours: 4,
  },
];

export const initialNotifications = [
  {
    id: 'notif-1',
    title: 'Today’s Focus Ready',
    message: '2 high-priority Vision Transformer tasks are scheduled for today in your active sprint.',
    time: 'Today',
    read: false,
    type: 'sprint' as const,
  },
  {
    id: 'notif-2',
    title: 'Priority Gap Reminder',
    message: 'GPU Acceleration, Quantization & ONNX currently has no linked proof artifact in Proof Vault.',
    time: 'Yesterday',
    read: false,
    type: 'alert' as const,
  },
];

export const defaultState: AppState = {
  profile: initialProfile,
  skills: initialSkills,
  decodedRoles: initialDecodedRoles,
  currentRoleId: 'role-ai-engineer-applied',
  sprints: [initialSprintPlan],
  activeSprintId: 'sprint-ai-30day',
  proofs: initialProofs,
  questions: initialQuestions,
  activityLog: initialActivityLog,
  notifications: initialNotifications,
};
