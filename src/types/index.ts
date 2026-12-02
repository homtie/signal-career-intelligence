export type NavPage =
  | 'dashboard'
  | 'role-decoder'
  | 'skill-gap'
  | 'sprint-planner'
  | 'proof-vault'
  | 'interview-lab'
  | 'analytics'
  | 'settings';

export type SkillCategory =
  | 'Deep Learning & Architectures'
  | 'Computer Vision & NLP'
  | 'ML Systems & Backend'
  | 'MLOps & Infrastructure'
  | 'Data & Algorithms'
  | 'Research & Communication';

export type PriorityLevel = 'Critical' | 'Moderate' | 'Aligned' | 'Strength';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  currentLevel: number; // 0 - 5 (User self-assessed)
  targetLevel: number; // 0 - 5 (Target role requirement)
  gap: number; // targetLevel - currentLevel
  priority: PriorityLevel;
  verifiedEvidenceCount: number;
  roleRequirement?: 'required' | 'preferred';
  notes?: string;
  suggestedAction?: string;
  isCustom?: boolean;
  lastUpdated?: string;
}

export interface ExtractedSkill {
  id: string;
  name: string;
  category: SkillCategory;
  priority: 'required' | 'preferred';
  frequency: number;
  contextSnippet?: string;
  source: 'parsed' | 'user';
}

export interface DecodedRole {
  id: string;
  title: string;
  company: string;
  targetSeniority: 'Intern / Student' | 'Entry / New Grad' | 'Junior' | 'Mid-Level' | 'Senior';
  location?: string;
  rawText: string;
  decodedAt: string;
  technicalSkills: ExtractedSkill[];
  softSkills: string[];
  qualifications: string[];
  responsibilities: string[];
  keywords: string[];
  overlapPercent: number; // Computed locally from user's matrix vs parsed skills
  localComparison: {
    matchedSkills: string[];
    skillsToGrow: string[];
    untrackedSkills: string[];
    methodologyNote: string;
  };
  suggestedSprintGoal: string;
  userNotes?: string;
}

export type SprintDuration = '7-day' | '30-day' | '90-day';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export type DeliverableType =
  | 'code'
  | 'reading'
  | 'deployment'
  | 'writeup'
  | 'interview'
  | 'experiment';

export interface SprintTask {
  id: string;
  title: string;
  description: string;
  category: SkillCategory;
  skillRef?: string;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  estimatedHours: number;
  completed: boolean;
  completedAt?: string;
  dayNumber: number;
  resourceLink?: string;
  deliverableType: DeliverableType;
}

export interface SprintPhase {
  id: string;
  name: string;
  description: string;
  weekNumber: number;
  tasks: SprintTask[];
}

export interface SprintPlan {
  id: string;
  title: string;
  duration: SprintDuration;
  description: string;
  targetRole: string;
  startDate: string;
  targetEndDate: string;
  phases: SprintPhase[];
  isActive: boolean;
}

export type ProofType =
  | 'Project'
  | 'GitHub Repository'
  | 'Certificate'
  | 'Achievement'
  | 'Research'
  | 'Internship Work'
  | 'Technical Writeup';

export interface ProofItem {
  id: string;
  title: string;
  type: ProofType;
  description: string;
  linkUrl?: string;
  repoUrl?: string;
  completionDate: string;
  skillsLinked: string[];
  outcome?: string;
  status: 'completed' | 'in_progress' | 'draft';
  featured: boolean;
}

export type QuestionType = 'technical' | 'system_design' | 'behavioural' | 'scenario';
export type QuestionDifficulty = 'Foundational' | 'Intermediate' | 'Advanced';
export type PracticeStatus = 'saved' | 'practicing' | 'mastered';

export interface StarFramework {
  situation: string;
  task: string;
  action: string;
  result: string;
  engineeringTradeoffs?: string;
  pitfallsToAvoid?: string;
}

export interface PracticeSession {
  id: string;
  date: string;
  durationSeconds: number;
  selfScore: number; // 1 - 5
  note?: string;
}

export interface SelfRubric {
  clarity: number; // 1 - 5
  technicalDepth: number; // 1 - 5
  tradeoffs: number; // 1 - 5
}

export interface InterviewQuestion {
  id: string;
  question: string;
  roleCategory: string;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  relatedSkills: string[];
  starFramework: StarFramework;
  answerGuidance: string;
  userNotes?: string;
  status: PracticeStatus;
  rating?: number; // Computed or user-selected 1-5
  rubric?: SelfRubric;
  practiceHistory: PracticeSession[];
  lastPracticed?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  headline: string;
  primaryGoal: string;
  currentFocus: string;
  targetRole: string;
  dreamCompany: string;
  targetTimeline: string;
  experienceLevel: 'Engineering Student' | 'New Graduate' | 'Junior Engineer' | 'Career Transitioner';
  weeklyHoursCommitment: number;
  onboardingCompleted: boolean;
}

export interface ActivityLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  type: 'task_completed' | 'skill_updated' | 'proof_added' | 'interview_practiced' | 'role_decoded';
  summary: string;
  hours?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'success' | 'alert' | 'sprint';
}

export interface AppState {
  profile: UserProfile;
  skills: SkillItem[];
  decodedRoles: DecodedRole[];
  currentRoleId: string | null;
  sprints: SprintPlan[];
  activeSprintId: string | null;
  proofs: ProofItem[];
  questions: InterviewQuestion[];
  activityLog: ActivityLogEntry[];
  notifications: NotificationItem[];
}
