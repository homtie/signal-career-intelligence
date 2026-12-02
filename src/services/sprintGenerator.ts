import { DecodedRole, SprintDuration, SprintPhase, SprintPlan, SkillItem } from '../types';
import { rankSkillGaps } from '../utils/skillHelpers';

function addDaysIso(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime() + days * 86400000);
  return d.toISOString().split('T')[0];
}

export function generateSprintPlanFromGaps(
  targetRole: string,
  duration: SprintDuration,
  skillGaps: SkillItem[],
  activeRole?: DecodedRole
): SprintPlan {
  const topGaps = rankSkillGaps(skillGaps, activeRole).slice(0, 4);

  const fallbackSkills: SkillItem[] =
    topGaps.length > 0
      ? topGaps
      : [
          {
            id: 'default-gap-1',
            name: 'Vision Transformers (ViT) & Attention',
            category: 'Computer Vision & NLP',
            currentLevel: 2,
            targetLevel: 4,
            gap: 2,
            priority: 'Critical',
            verifiedEvidenceCount: 0,
          },
          {
            id: 'default-gap-2',
            name: 'Model Serving & Inference Optimization',
            category: 'ML Systems & Backend',
            currentLevel: 2,
            targetLevel: 4,
            gap: 2,
            priority: 'Critical',
            verifiedEvidenceCount: 0,
          },
        ];

  const primaryGap = fallbackSkills[0];
  const secondaryGap = fallbackSkills[1] || fallbackSkills[0];
  const tertiaryGap = fallbackSkills[2] || secondaryGap;

  const now = new Date();
  const startDate = addDaysIso(now, 0);
  const totalDays = duration === '7-day' ? 7 : duration === '30-day' ? 30 : 90;
  const targetEndDate = addDaysIso(now, totalDays);
  const ts = Date.now().toString(36);

  let title = '';
  let description = '';
  let phases: SprintPhase[] = [];

  if (duration === '7-day') {
    title = `7-Day Focused Build: ${primaryGap.name}`;
    description = `Intensive 1-week execution block to close ${primaryGap.name} through hands-on implementation and reproducible documentation.`;

    phases = [
      {
        id: `phase-7d-1-${ts}`,
        name: 'Days 1–3: Core Mechanics & Baseline Implementation',
        description: 'Study primary architecture details and implement a minimal working baseline.',
        weekNumber: 1,
        tasks: [
          {
            id: `task-${ts}-1`,
            title: `Implement core ${primaryGap.name} module from scratch`,
            description: 'Write clean, tested code without relying on high-level wrapper abstractions.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 0),
            estimatedHours: 4,
            completed: false,
            dayNumber: 1,
            deliverableType: 'code',
          },
          {
            id: `task-${ts}-2`,
            title: 'Run controlled baseline evaluation & log metrics',
            description: 'Verify convergence, loss curves, and edge-case failure behavior.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 2),
            estimatedHours: 3,
            completed: false,
            dayNumber: 3,
            deliverableType: 'experiment',
          },
        ],
      },
      {
        id: `phase-7d-2-${ts}`,
        name: 'Days 4–7: Refinement & Proof Documentation',
        description: 'Package results, write an engineering summary, and add to Proof Vault.',
        weekNumber: 1,
        tasks: [
          {
            id: `task-${ts}-3`,
            title: 'Conduct ablation study & document architectural tradeoffs',
            description: 'Compare 2–3 hyperparameters or design variants with clear tables.',
            category: 'Research & Communication',
            priority: 'Medium',
            dueDate: addDaysIso(now, 5),
            estimatedHours: 3,
            completed: false,
            dayNumber: 5,
            deliverableType: 'writeup',
          },
          {
            id: `task-${ts}-4`,
            title: 'Publish clean repository & add evidence to Proof Vault',
            description: 'Finalize README with architecture diagram, reproduction steps, and concrete results.',
            category: 'Research & Communication',
            priority: 'Medium',
            dueDate: addDaysIso(now, 7),
            estimatedHours: 2,
            completed: false,
            dayNumber: 7,
            deliverableType: 'deployment',
          },
        ],
      },
    ];
  } else if (duration === '30-day') {
    title = `30-Day AI Engineering Sprint: ${primaryGap.name}`;
    description = `Structured 4-week plan bridging ${primaryGap.name} and ${secondaryGap.name} for ${targetRole}.`;

    phases = [
      {
        id: `phase-30d-1-${ts}`,
        name: 'Week 1: Foundations & Paper-to-Code Setup',
        description: `Establish solid mental models and reproducible code for ${primaryGap.name}.`,
        weekNumber: 1,
        tasks: [
          {
            id: `task-${ts}-1`,
            title: `Study core papers & internals for ${primaryGap.name}`,
            description: 'Annotate architecture equations, tensor shapes, and normalization placements.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 0),
            estimatedHours: 4,
            completed: false,
            dayNumber: 1,
            deliverableType: 'reading',
          },
          {
            id: `task-${ts}-2`,
            title: 'Build modular PyTorch / Python training harness',
            description: 'Set up deterministic seeding, dataloaders, and validation metrics.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 4),
            estimatedHours: 6,
            completed: false,
            dayNumber: 5,
            deliverableType: 'code',
          },
        ],
      },
      {
        id: `phase-30d-2-${ts}`,
        name: 'Week 2: Model Implementation & Experimentation',
        description: `Develop end-to-end training runs and bridge ${secondaryGap.name}.`,
        weekNumber: 2,
        tasks: [
          {
            id: `task-${ts}-3`,
            title: `Train & evaluate ${primaryGap.name} pipeline`,
            description: 'Compare baseline vs improved architecture on a held-out evaluation split.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 10),
            estimatedHours: 7,
            completed: false,
            dayNumber: 10,
            deliverableType: 'experiment',
          },
          {
            id: `task-${ts}-4`,
            title: `Integrate ${secondaryGap.name} component`,
            description: 'Connect model weights to structured inference or evaluation tooling.',
            category: secondaryGap.category,
            skillRef: secondaryGap.id,
            priority: 'Medium',
            dueDate: addDaysIso(now, 14),
            estimatedHours: 5,
            completed: false,
            dayNumber: 14,
            deliverableType: 'code',
          },
        ],
      },
      {
        id: `phase-30d-3-${ts}`,
        name: 'Week 3: Packaging, Serving & Reliability',
        description: 'Containerize model inference and benchmark latency/memory footprints.',
        weekNumber: 3,
        tasks: [
          {
            id: `task-${ts}-5`,
            title: 'Wrap model behind typed FastAPI inference endpoint',
            description: 'Add request validation, batching considerations, and clean error handling.',
            category: 'ML Systems & Backend',
            priority: 'Medium',
            dueDate: addDaysIso(now, 18),
            estimatedHours: 5,
            completed: false,
            dayNumber: 18,
            deliverableType: 'deployment',
          },
          {
            id: `task-${ts}-6`,
            title: 'Containerize with Docker & verify cold-start behavior',
            description: 'Produce slim Dockerfile and benchmark CPU/GPU inference latency.',
            category: 'MLOps & Infrastructure',
            priority: 'Low',
            dueDate: addDaysIso(now, 21),
            estimatedHours: 4,
            completed: false,
            dayNumber: 21,
            deliverableType: 'deployment',
          },
        ],
      },
      {
        id: `phase-30d-4-${ts}`,
        name: 'Week 4: Proof Entry & Technical Walkthrough',
        description: 'Document outcomes in Proof Vault and practice articulating design choices.',
        weekNumber: 4,
        tasks: [
          {
            id: `task-${ts}-7`,
            title: 'Write technical case study & log in Proof Vault',
            description: 'Summarize dataset choices, failure modes, and quantitative results.',
            category: 'Research & Communication',
            priority: 'High',
            dueDate: addDaysIso(now, 26),
            estimatedHours: 4,
            completed: false,
            dayNumber: 26,
            deliverableType: 'writeup',
          },
          {
            id: `task-${ts}-8`,
            title: 'Practice 4 technical & design questions in Interview Lab',
            description: 'Use the timed workspace to rehearse explaining architecture tradeoffs.',
            category: 'Research & Communication',
            priority: 'Medium',
            dueDate: addDaysIso(now, 30),
            estimatedHours: 3,
            completed: false,
            dayNumber: 30,
            deliverableType: 'interview',
          },
        ],
      },
    ];
  } else {
    title = `90-Day AI Engineering Roadmap: ${targetRole}`;
    description = `Comprehensive 3-month progression covering ${primaryGap.name}, ${secondaryGap.name}, and ${tertiaryGap.name}.`;

    phases = [
      {
        id: `phase-90d-1-${ts}`,
        name: 'Month 1: Deep Learning & Architecture Mastery',
        description: 'Solidify CNN, Transformer, and Vision Transformer foundations through code.',
        weekNumber: 1,
        tasks: [
          {
            id: `task-${ts}-1`,
            title: `Complete deep-dive implementation for ${primaryGap.name}`,
            description: 'Reproduce key architectural blocks and verify gradients and training stability.',
            category: primaryGap.category,
            skillRef: primaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 0),
            estimatedHours: 12,
            completed: false,
            dayNumber: 14,
            deliverableType: 'code',
          },
          {
            id: `task-${ts}-2`,
            title: 'Publish benchmark write-up & error analysis',
            description: 'Document attention visualizations, confusion matrices, and failure cases.',
            category: 'Research & Communication',
            priority: 'Medium',
            dueDate: addDaysIso(now, 28),
            estimatedHours: 6,
            completed: false,
            dayNumber: 28,
            deliverableType: 'writeup',
          },
        ],
      },
      {
        id: `phase-90d-2-${ts}`,
        name: 'Month 2: ML Systems, Retrieval & Serving',
        description: 'Build production-ready inference services and evaluation harnesses.',
        weekNumber: 5,
        tasks: [
          {
            id: `task-${ts}-3`,
            title: `Ship end-to-end project addressing ${secondaryGap.name}`,
            description: 'Combine clean backend APIs, automated evals, and reproducible containers.',
            category: secondaryGap.category,
            skillRef: secondaryGap.id,
            priority: 'High',
            dueDate: addDaysIso(now, 45),
            estimatedHours: 14,
            completed: false,
            dayNumber: 45,
            deliverableType: 'deployment',
          },
          {
            id: `task-${ts}-4`,
            title: `Deepen ${tertiaryGap.name} capabilities`,
            description: 'Optimize throughput, memory footprint, and automated evaluation coverage.',
            category: tertiaryGap.category,
            skillRef: tertiaryGap.id,
            priority: 'Medium',
            dueDate: addDaysIso(now, 60),
            estimatedHours: 10,
            completed: false,
            dayNumber: 60,
            deliverableType: 'experiment',
          },
        ],
      },
      {
        id: `phase-90d-3-${ts}`,
        name: 'Month 3: Portfolio Polish & Interview Readiness',
        description: 'Consolidate Research AI, MEMOIR, and InterviewAI evidence and run mock sessions.',
        weekNumber: 9,
        tasks: [
          {
            id: `task-${ts}-5`,
            title: 'Audit Proof Vault & link all evidence to Skill Matrix',
            description: 'Ensure every target role skill is backed by concrete project links and outcomes.',
            category: 'Research & Communication',
            priority: 'High',
            dueDate: addDaysIso(now, 75),
            estimatedHours: 6,
            completed: false,
            dayNumber: 75,
            deliverableType: 'writeup',
          },
          {
            id: `task-${ts}-6`,
            title: 'Complete timed system design & ML theory drills',
            description: 'Log practice sessions across all core interview categories in Interview Lab.',
            category: 'Research & Communication',
            priority: 'High',
            dueDate: addDaysIso(now, 90),
            estimatedHours: 8,
            completed: false,
            dayNumber: 90,
            deliverableType: 'interview',
          },
        ],
      },
    ];
  }

  return {
    id: `sprint-${duration}-${ts}`,
    title,
    duration,
    description,
    targetRole,
    startDate,
    targetEndDate,
    phases,
    isActive: true,
  };
}
