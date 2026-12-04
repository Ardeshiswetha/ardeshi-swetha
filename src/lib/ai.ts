import type {
  AgentAction,
  CareerOSState,
  CareerPath,
  InterviewFeedback,
  ProfessionalIdentity,
  ProjectIdea,
  QuizAnswers,
  RoadmapWeek,
  SkillGap,
  StudentProfile,
} from '../types/career';

export type AITask =
  | 'discover'
  | 'roadmap'
  | 'upskill'
  | 'project_ideas'
  | 'identity'
  | 'mock_interview_question'
  | 'mock_interview_evaluate'
  | 'agent_chat';

export interface AIResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  fallback: T;
}

/**
 * Unified LLM helper function.
 * Routes all AI calls through the server-side /api/ai proxy (which uses GEMINI_API_KEY)
 * and always returns a profile-aware fallback payload so the demo stays resilient if offline.
 */
export async function callCareerAI<T>(
  task: AITask,
  payload: Record<string, unknown>,
): Promise<AIResult<T>> {
  const fallback = buildFallbackResponse(task, payload) as T;

  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({task, payload}),
    });

    const json = await response.json();
    if (!response.ok || !json.ok) {
      return {
        ok: false,
        error: json.error ?? `AI request failed (${response.status})`,
        fallback,
      };
    }

    return {
      ok: true,
      data: json.data as T,
      fallback,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error reaching AI server',
      fallback,
    };
  }
}

function buildFallbackResponse(
  task: AITask,
  payload: Record<string, unknown>,
): unknown {
  const profile = (payload.profile ?? {}) as Partial<StudentProfile>;
  const chosenPath = (payload.chosenPath ?? {}) as Partial<CareerPath>;
  const name = profile.name || 'Student';
  const interests = profile.interests?.join(', ') || 'AI & Software Engineering';
  const skills = profile.skills ?? ['Python', 'JavaScript'];

  switch (task) {
    case 'discover': {
      const quiz = (payload.quizAnswers ?? {}) as Partial<QuizAnswers>;
      return {
        paths: [
          {
            id: 'ai-product-engineer',
            title: 'AI Product Engineer (Full-Stack + LLMs)',
            matchScore: 95,
            reason: `Strongly aligns with your interest in ${interests} and building ${quiz.buildPreference || 'user-facing tools'}.`,
            keySkills: [
              'TypeScript',
              'React',
              'FastAPI / Node.js',
              'LLM Orchestration & RAG',
              'PostgreSQL',
              'System Design',
            ],
            demandOutlook: 'High growth across AI startups & SaaS product teams',
          },
          {
            id: 'ml-systems-engineer',
            title: 'Applied Machine Learning Engineer',
            matchScore: 87,
            reason: `Builds on your ${skills[0] || 'Python'} foundation toward training, evaluation, and model serving.`,
            keySkills: [
              'Python',
              'PyTorch',
              'Data Pipelines',
              'Model Evaluation',
              'FastAPI',
              'Docker',
            ],
            demandOutlook: 'Strong demand in data & AI platform teams',
          },
          {
            id: 'fullstack-platform-dev',
            title: 'Full-Stack Software Engineer',
            matchScore: 83,
            reason:
              'Offers the broadest volume of 2nd/3rd-year summer internships with clear portfolio evaluation.',
            keySkills: [
              'TypeScript',
              'React',
              'Node.js',
              'PostgreSQL',
              'Testing & CI',
              'Docker',
            ],
            demandOutlook: 'Consistent high campus & remote internship volume',
          },
        ],
      };
    }

    case 'roadmap': {
      const hrs = profile.hoursPerWeek ?? 12;
      const half = Math.max(2, Math.round(hrs / 2));
      const weeks: Array<Omit<RoadmapWeek, 'milestones'> & {milestones: Array<{id: string; title: string; skillTag: string; estimatedHours: number}>}> = [
        {
          weekNumber: 1,
          theme: `Core Foundations for ${chosenPath.title || 'Target Role'}`,
          milestones: [
            {
              id: `rm-${Date.now()}-1`,
              title: 'Audit existing skills and build a typed TypeScript starter project',
              skillTag: 'TypeScript',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-2`,
              title: 'Set up clean Git branching and automated linting workflow',
              skillTag: 'Git',
              estimatedHours: half,
            },
          ],
        },
        {
          weekNumber: 2,
          theme: 'Backend APIs & Data Layer',
          milestones: [
            {
              id: `rm-${Date.now()}-3`,
              title: 'Create a REST API with FastAPI or Express and schema validation',
              skillTag: 'Backend APIs',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-4`,
              title: 'Model core entities in PostgreSQL and write indexed queries',
              skillTag: 'PostgreSQL',
              estimatedHours: half,
            },
          ],
        },
        {
          weekNumber: 3,
          theme: 'AI & Core Domain Integration',
          milestones: [
            {
              id: `rm-${Date.now()}-5`,
              title: 'Implement server-side LLM integration with structured JSON output',
              skillTag: 'LLM Orchestration',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-6`,
              title: 'Build responsive frontend states for loading, errors, and retries',
              skillTag: 'React',
              estimatedHours: half,
            },
          ],
        },
        {
          weekNumber: 4,
          theme: 'Applied Retrieval & Evaluation',
          milestones: [
            {
              id: `rm-${Date.now()}-7`,
              title: 'Add embeddings search over real documents or datasets',
              skillTag: 'Vector Search',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-8`,
              title: 'Write 10 integration checks verifying response accuracy',
              skillTag: 'Testing',
              estimatedHours: half,
            },
          ],
        },
        {
          weekNumber: 5,
          theme: 'Ship Flagship Portfolio Project',
          milestones: [
            {
              id: `rm-${Date.now()}-9`,
              title: 'Containerize and deploy live demo with architecture README',
              skillTag: 'Deployment',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-10`,
              title: 'Publish concise LinkedIn showcase post with demo walkthrough',
              skillTag: 'Identity',
              estimatedHours: half,
            },
          ],
        },
        {
          weekNumber: 6,
          theme: 'Interview & Opportunity Execution',
          milestones: [
            {
              id: `rm-${Date.now()}-11`,
              title: 'Run 3 timed mock interviews covering architecture and debugging',
              skillTag: 'Interviewing',
              estimatedHours: half,
            },
            {
              id: `rm-${Date.now()}-12`,
              title: 'Submit applications to top-fit internships and hackathons',
              skillTag: 'Applications',
              estimatedHours: half,
            },
          ],
        },
      ];
      return {weeks};
    }

    case 'upskill': {
      const gaps: Array<Omit<SkillGap, 'status'>> = [
        {
          id: 'gap-ts',
          skill: 'TypeScript',
          priority: 'High',
          whyItMatters: 'Eliminates runtime bugs and is expected in modern React/Node codebases.',
          resources: [
            {
              title: 'TypeScript for JavaScript Programmers',
              provider: 'TypeScript Docs',
              url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html',
              duration: '2 hrs',
            },
            {
              title: 'Beginners TypeScript Tutorial',
              provider: 'Total TypeScript',
              url: 'https://www.totaltypescript.com/tutorials/beginners-typescript',
              duration: '4 hrs',
            },
          ],
        },
        {
          id: 'gap-rag',
          skill: 'LLM Orchestration & RAG',
          priority: 'High',
          whyItMatters: 'Turns generic API calls into grounded, reliable AI product features.',
          resources: [
            {
              title: 'Gemini API Documentation & Structured JSON',
              provider: 'Google AI',
              url: 'https://ai.google.dev/gemini-api/docs',
              duration: '3 hrs',
            },
            {
              title: 'Building & Evaluating Advanced RAG',
              provider: 'DeepLearning.AI',
              url: 'https://www.deeplearning.ai/short-courses/',
              duration: '2.5 hrs',
            },
          ],
        },
        {
          id: 'gap-api',
          skill: 'FastAPI / Express Backend',
          priority: 'Medium',
          whyItMatters: 'Powers secure server-side AI proxies, auth, and persistent storage.',
          resources: [
            {
              title: 'FastAPI Official Tutorial',
              provider: 'FastAPI',
              url: 'https://fastapi.tiangolo.com/tutorial/',
              duration: '4 hrs',
            },
            {
              title: 'Full Stack Open Part 3: Node & Express',
              provider: 'University of Helsinki',
              url: 'https://fullstackopen.com/en/part3',
              duration: '5 hrs',
            },
          ],
        },
      ];
      return {gaps};
    }

    case 'project_ideas': {
      const ideas: ProjectIdea[] = [
        {
          id: `idea-${Date.now()}-1`,
          title: 'SyllabusRAG — Citation-Backed Lecture Copilot',
          description:
            'Semantic search and study quiz generator over uploaded course PDFs with page-level citations.',
          targetGap: 'LLM Orchestration & RAG',
          difficulty: 'Intermediate',
          estimatedHours: 14,
          techStack: ['React', 'TypeScript', 'FastAPI', 'Vector Search'],
        },
        {
          id: `idea-${Date.now()}-2`,
          title: 'PRGuard — Automated Hackathon Code Reviewer',
          description:
            'Scans GitHub pull requests for missing error handling, hardcoded secrets, and edge-case bugs.',
          targetGap: 'TypeScript',
          difficulty: 'Intermediate',
          estimatedHours: 10,
          techStack: ['TypeScript', 'Node.js', 'Express', 'GitHub API'],
        },
        {
          id: `idea-${Date.now()}-3`,
          title: 'DeployBox — Student Micro-Sandbox Runner',
          description:
            'Web IDE for running isolated Python and SQL lab snippets with instant unit-test feedback.',
          targetGap: 'Docker & Cloud Deployment',
          difficulty: 'Stretch',
          estimatedHours: 16,
          techStack: ['React', 'Docker', 'Python', 'PostgreSQL'],
        },
      ];
      return {ideas};
    }

    case 'identity': {
      const pathTitle = chosenPath.title || 'Software & AI Engineer';
      const result: Omit<ProfessionalIdentity, 'updatedAt'> = {
        linkedinHeadline: `${profile.year || 'College'} ${profile.branch || 'CS'} Student | Targeting ${pathTitle} (${skills.slice(0, 4).join(', ')})`,
        linkedinAbout: `I am ${name}, a ${profile.year || '2nd-year'} ${profile.branch || 'Computer Science'} student focused on ${interests}. I enjoy building practical end-to-end software that bridges solid engineering fundamentals with applied AI.\n\nCurrently focusing on ${profile.goals || 'shipping portfolio projects and preparing for technical internships'} using ${skills.join(', ')}.`,
        resumeSummary: `${profile.year || '2nd-year'} ${profile.branch || 'CSE'} student skilled in ${skills.slice(0, 5).join(', ')}. Experienced in building and shipping full-stack web and AI-assisted tools with clean architecture. Actively seeking internship opportunities in ${pathTitle}.`,
      };
      return result;
    }

    case 'mock_interview_question': {
      const role = (payload.role as string) || 'AI Product Engineer Intern';
      return {
        question: `As a ${role} candidate, how would you design an API endpoint that calls an LLM while keeping latency predictable and ensuring the frontend never crashes on malformed JSON?`,
        category: 'Technical',
        keyPoints: [
          'Enforce structured output / response schema on the LLM call',
          'Keep API keys server-side and add request validation + timeout handling',
          'Provide explicit error propagation and fallback UI states on the client',
        ],
      };
    }

    case 'mock_interview_evaluate': {
      const answer = String(payload.answer || '');
      const hasDetails = answer.trim().length > 80;
      const result: InterviewFeedback = {
        score: hasDetails ? 82 : 64,
        strengths: [
          'Directly addressed the core engineering requirement.',
          hasDetails
            ? 'Provided concrete technical steps rather than vague high-level claims.'
            : 'Clear and concise opening framing.',
        ],
        improvements: [
          'Include specific failure modes such as upstream rate limits (429) or schema parse errors.',
          'Quantify or clarify latency trade-offs (e.g., streaming vs. full JSON response).',
        ],
        sampleAnswer:
          'I would place the LLM call behind a server-side Express or FastAPI endpoint so credentials stay off the client, enforce a strict JSON response schema with Zod/Pydantic validation, apply an AbortController timeout with bounded retries, and surface clear error states to the UI.',
      };
      return result;
    }

    case 'agent_chat': {
      const ctx = payload.context as CareerOSState | undefined;
      const firstOpen = ctx?.roadmap
        ?.flatMap((w) => w.milestones)
        .find((m) => !m.completed);
      const firstOpp = ctx?.opportunities?.[0];
      const actions: AgentAction[] = [];
      if (firstOpen) {
        actions.push({
          type: 'tick_roadmap_item',
          label: `Complete: ${firstOpen.title.slice(0, 34)}...`,
          targetValue: firstOpen.id,
        });
      }
      if (firstOpp) {
        actions.push({
          type: 'track_opportunity',
          label: `Track ${firstOpp.title}`,
          targetValue: firstOpp.id,
        });
      }
      actions.push({
        type: 'navigate_module',
        label: 'Open Mock Interview Lab',
        targetValue: 'internships',
      });

      return {
        reply: `Based on your current CareerOS state, your highest-leverage move right now is finishing "${firstOpen?.title || 'your next roadmap milestone'}" and locking in your submission for ${firstOpp?.title || 'upcoming hackathons'} before the deadline. You can execute any of the actions below directly.`,
        topActions: [
          firstOpen
            ? `Finish "${firstOpen.title}" (${firstOpen.estimatedHours}h)`
            : 'Review your Week 6 interview milestones',
          'Start a skill-gap portfolio project in Build & Showcase',
          firstOpp
            ? `Track & prepare for ${firstOpp.title} (due ${firstOpp.deadline})`
            : 'Log your next internship application',
        ],
        actions,
      };
    }
  }
}
