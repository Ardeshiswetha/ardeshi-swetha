export type ModuleId =
  | 'dashboard'
  | 'discover'
  | 'roadmap'
  | 'upskill'
  | 'showcase'
  | 'opportunities'
  | 'identity'
  | 'internships'
  | 'agent';

export interface StudentProfile {
  name: string;
  branch: string;
  year: string;
  college: string;
  interests: string[];
  skills: string[];
  goals: string;
  hoursPerWeek: number;
  avatarUrl: string;
  onboarded: boolean;
}

export interface QuizAnswers {
  problemType: string;
  buildPreference: string;
  workStyle: string;
  domainFocus: string;
}

export interface CareerPath {
  id: string;
  title: string;
  matchScore: number;
  reason: string;
  keySkills: string[];
  demandOutlook: string;
}

export interface RoadmapMilestone {
  id: string;
  title: string;
  skillTag: string;
  estimatedHours: number;
  completed: boolean;
}

export interface RoadmapWeek {
  weekNumber: number;
  theme: string;
  milestones: RoadmapMilestone[];
}

export interface UpskillResource {
  title: string;
  provider: string;
  url: string;
  duration: string;
}

export interface SkillGap {
  id: string;
  skill: string;
  priority: 'High' | 'Medium' | 'Foundation';
  whyItMatters: string;
  status: 'gap' | 'learning' | 'mastered';
  resources: UpskillResource[];
}

export interface ProjectIdea {
  id: string;
  title: string;
  description: string;
  targetGap: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Stretch';
  estimatedHours: number;
  techStack: string[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl?: string;
  createdAt: string;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Contest'
  | 'Workshop'
  | 'Fellowship';

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadline: string;
  mode: 'Remote' | 'Hybrid' | 'In-Person';
  tags: string[];
  prizeOrOutcome: string;
  url: string;
}

export interface ProfessionalIdentity {
  linkedinHeadline: string;
  linkedinAbout: string;
  resumeSummary: string;
  updatedAt: string;
}

export type ApplicationStatus = 'Saved' | 'Applied' | 'Interview' | 'Offer';

export interface ApplicationItem {
  id: string;
  company: string;
  role: string;
  type: 'Internship' | 'Hackathon' | 'Fellowship';
  status: ApplicationStatus;
  deadline: string;
  notes: string;
  opportunityId?: string;
}

export interface InterviewFeedback {
  score: number;
  strengths: string[];
  improvements: string[];
  sampleAnswer: string;
}

export interface InterviewSession {
  id: string;
  role: string;
  category: string;
  question: string;
  answer: string;
  feedback: InterviewFeedback;
  createdAt: string;
}

export type AgentActionType =
  | 'tick_roadmap_item'
  | 'add_skill'
  | 'track_opportunity'
  | 'navigate_module';

export interface AgentAction {
  type: AgentActionType;
  label: string;
  targetValue: string;
  executed?: boolean;
}

export interface AgentMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  topActions?: string[];
  actions?: AgentAction[];
  timestamp: string;
}

export interface CareerOSState {
  profile: StudentProfile;
  quizAnswers: QuizAnswers;
  careerPaths: CareerPath[];
  selectedPathId: string;
  roadmap: RoadmapWeek[];
  skillGaps: SkillGap[];
  projectIdeas: ProjectIdea[];
  projects: PortfolioProject[];
  opportunities: Opportunity[];
  identity: ProfessionalIdentity;
  applications: ApplicationItem[];
  interviewSessions: InterviewSession[];
  agentMessages: AgentMessage[];
}
