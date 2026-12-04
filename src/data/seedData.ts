import type {CareerOSState} from '../types/career';

export const SEED_AVATAR_URL =
  '/src/assets/images/avatar_student_aarav_1796358720469.jpg';

export function createSeedState(): CareerOSState {
  return {
    profile: {
      name: 'Aarav Sharma',
      branch: 'B.Tech Computer Science & Engineering',
      year: '2nd Year',
      college: 'National Institute of Technology',
      interests: ['Applied AI', 'Full-Stack Web Dev', 'Developer Tools'],
      skills: ['Python', 'JavaScript', 'HTML/CSS', 'React Basics', 'Git', 'SQL'],
      goals: 'Land a Summer 2027 AI Product Engineering Internship and ship 3 deployed projects',
      hoursPerWeek: 12,
      avatarUrl: SEED_AVATAR_URL,
      onboarded: true,
    },
    quizAnswers: {
      problemType: 'Building intelligent user-facing web products',
      buildPreference: 'End-to-end web apps powered by LLM APIs and clean UX',
      workStyle: 'Fast iteration in small cross-functional teams',
      domainFocus: 'AI Applications & Full-Stack Engineering',
    },
    careerPaths: [
      {
        id: 'ai-product-engineer',
        title: 'AI Product Engineer (Full-Stack + LLMs)',
        matchScore: 95,
        reason:
          'Combines your React & Python base with your strong interest in Applied AI and interactive web tools.',
        keySkills: [
          'TypeScript',
          'React',
          'Node.js / FastAPI',
          'LLM Orchestration & RAG',
          'PostgreSQL / Vector DB',
          'System Design',
        ],
        demandOutlook: 'High internship growth across startups & SaaS teams',
      },
      {
        id: 'ml-systems-engineer',
        title: 'Applied Machine Learning Engineer',
        matchScore: 86,
        reason:
          'Fits your Python foundation and CSE coursework if you want deeper model evaluation and data pipelines.',
        keySkills: [
          'Python',
          'PyTorch',
          'Scikit-Learn',
          'Data Pipelines',
          'FastAPI',
          'Experiment Tracking',
        ],
        demandOutlook: 'Strong demand in research-driven product companies',
      },
      {
        id: 'fullstack-platform-dev',
        title: 'Full-Stack Software Engineer',
        matchScore: 82,
        reason:
          'Leverages your web dev skills right away with clear campus internship pipelines and reliable hiring volume.',
        keySkills: [
          'TypeScript',
          'React',
          'Express / Next.js',
          'PostgreSQL',
          'Docker',
          'Testing & CI',
        ],
        demandOutlook: 'Broadest volume of 2nd/3rd-year summer internships',
      },
    ],
    selectedPathId: 'ai-product-engineer',
    roadmap: [
      {
        weekNumber: 1,
        theme: 'TypeScript & Modern React Patterns',
        milestones: [
          {
            id: 'w1-m1',
            title: 'Master React hooks, state architecture, and component composition',
            skillTag: 'React Basics',
            estimatedHours: 6,
            completed: true,
          },
          {
            id: 'w1-m2',
            title: 'Convert a JavaScript web app to strict TypeScript interfaces',
            skillTag: 'TypeScript',
            estimatedHours: 6,
            completed: false,
          },
        ],
      },
      {
        weekNumber: 2,
        theme: 'Backend APIs with Node.js & FastAPI',
        milestones: [
          {
            id: 'w2-m1',
            title: 'Build a typed REST API with input validation and error handling',
            skillTag: 'Node.js / FastAPI',
            estimatedHours: 7,
            completed: false,
          },
          {
            id: 'w2-m2',
            title: 'Connect relational queries using PostgreSQL and parameterized SQL',
            skillTag: 'PostgreSQL',
            estimatedHours: 5,
            completed: false,
          },
        ],
      },
      {
        weekNumber: 3,
        theme: 'LLM Integration & Structured Outputs',
        milestones: [
          {
            id: 'w3-m1',
            title: 'Build a server-side LLM proxy with JSON schema validation',
            skillTag: 'LLM Orchestration',
            estimatedHours: 6,
            completed: false,
          },
          {
            id: 'w3-m2',
            title: 'Implement streaming responses and graceful fallback states',
            skillTag: 'LLM Orchestration',
            estimatedHours: 6,
            completed: false,
          },
        ],
      },
      {
        weekNumber: 4,
        theme: 'Retrieval-Augmented Generation (RAG)',
        milestones: [
          {
            id: 'w4-m1',
            title: 'Chunk course notes and store vector embeddings for semantic search',
            skillTag: 'Vector Search',
            estimatedHours: 7,
            completed: false,
          },
          {
            id: 'w4-m2',
            title: 'Evaluate retrieval precision with a 20-query test set',
            skillTag: 'Evaluation',
            estimatedHours: 5,
            completed: false,
          },
        ],
      },
      {
        weekNumber: 5,
        theme: 'Ship Flagship Portfolio Project & Deploy',
        milestones: [
          {
            id: 'w5-m1',
            title: 'Deploy full-stack AI app with clean README and architecture diagram',
            skillTag: 'Deployment',
            estimatedHours: 8,
            completed: false,
          },
          {
            id: 'w5-m2',
            title: 'Record a 90-second product walkthrough for LinkedIn & GitHub',
            skillTag: 'Communication',
            estimatedHours: 4,
            completed: false,
          },
        ],
      },
      {
        weekNumber: 6,
        theme: 'Internship Readiness & Mock Interviews',
        milestones: [
          {
            id: 'w6-m1',
            title: 'Complete 3 timed mock interviews covering system design & React/Python',
            skillTag: 'Interviewing',
            estimatedHours: 6,
            completed: false,
          },
          {
            id: 'w6-m2',
            title: 'Submit 8 tailored internship and hackathon applications',
            skillTag: 'Applications',
            estimatedHours: 6,
            completed: false,
          },
        ],
      },
    ],
    skillGaps: [
      {
        id: 'gap-ts',
        skill: 'TypeScript',
        priority: 'High',
        whyItMatters:
          'Standard across production React + Node.js engineering internships.',
        status: 'learning',
        resources: [
          {
            title: 'TypeScript Handbook for JS Programmers',
            provider: 'TypeScript Docs',
            url: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html',
            duration: '2 hrs',
          },
          {
            title: 'Total TypeScript Beginners Workshop',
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
        whyItMatters:
          'Core differentiator for AI Product Engineering roles over standard web devs.',
        status: 'gap',
        resources: [
          {
            title: 'Gemini API Structured Outputs & Tool Calling',
            provider: 'Google AI for Developers',
            url: 'https://ai.google.dev/gemini-api/docs',
            duration: '3 hrs',
          },
          {
            title: 'Building RAG from Scratch with Python',
            provider: 'DeepLearning.AI',
            url: 'https://www.deeplearning.ai/short-courses/',
            duration: '2.5 hrs',
          },
        ],
      },
      {
        id: 'gap-fastapi',
        skill: 'FastAPI / Node.js Backend',
        priority: 'Medium',
        whyItMatters:
          'Connects your Python AI workflows to responsive React frontends cleanly.',
        status: 'gap',
        resources: [
          {
            title: 'FastAPI Official Tutorial & User Guide',
            provider: 'FastAPI Docs',
            url: 'https://fastapi.tiangolo.com/tutorial/',
            duration: '4 hrs',
          },
          {
            title: 'Full Stack Open — Node.js & Express',
            provider: 'University of Helsinki',
            url: 'https://fullstackopen.com/en/part3',
            duration: '6 hrs',
          },
        ],
      },
      {
        id: 'gap-docker',
        skill: 'Docker & Cloud Deployment',
        priority: 'Foundation',
        whyItMatters:
          'Ensures your portfolio projects run reliably in live recruiter demos.',
        status: 'gap',
        resources: [
          {
            title: 'Docker Curriculum for Beginners',
            provider: 'docker-curriculum.com',
            url: 'https://docker-curriculum.com/',
            duration: '3 hrs',
          },
          {
            title: 'Missing Semester: Command-Line & Containers',
            provider: 'MIT CSAIL',
            url: 'https://missing.csail.mit.edu/',
            duration: '2 hrs',
          },
        ],
      },
    ],
    projectIdeas: [
      {
        id: 'idea-1',
        title: 'SyllabusRAG — Course Lecture & PDF Q&A Copilot',
        description:
          'Upload semester lecture slides and get citation-backed answers, practice quizzes, and exam topic summaries using embeddings and structured JSON output.',
        targetGap: 'LLM Orchestration & RAG',
        difficulty: 'Intermediate',
        estimatedHours: 14,
        techStack: ['React', 'TypeScript', 'FastAPI', 'Vector Search'],
      },
      {
        id: 'idea-2',
        title: 'CodeReviewPulse — PR Diff Reviewer for Student Teams',
        description:
          'A GitHub webhook tool that flags missing edge cases, SQL injection risks, and unclear naming in college hackathon pull requests.',
        targetGap: 'TypeScript',
        difficulty: 'Intermediate',
        estimatedHours: 10,
        techStack: ['TypeScript', 'Node.js', 'Express', 'GitHub API'],
      },
      {
        id: 'idea-3',
        title: 'CampusLab Runner — Containerized Code Sandbox',
        description:
          'Lightweight web runner for Python and JavaScript lab assignments with automated unit-test grading and Docker isolation.',
        targetGap: 'Docker & Cloud Deployment',
        difficulty: 'Stretch',
        estimatedHours: 18,
        techStack: ['React', 'FastAPI', 'Docker', 'PostgreSQL'],
      },
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'StudySync — Peer Note Searcher',
        description:
          'Built a searchable campus notes web app in React and Python SQLite supporting tag filters and quick markdown previews for 80+ classmates.',
        techStack: ['React', 'Python', 'SQL', 'Tailwind CSS'],
        githubUrl: 'https://github.com/aarav-sharma/studysync-notes',
        liveUrl: 'https://studysync-demo.vercel.app',
        createdAt: '2026-10-18',
      },
      {
        id: 'proj-2',
        title: 'AlgoViz — Graph Traversal Playground',
        description:
          'Interactive BFS, DFS, and Dijkstra pathfinding visualizer built to prepare for 2nd-year Data Structures & Algorithms labs.',
        techStack: ['JavaScript', 'HTML/CSS', 'Canvas API'],
        githubUrl: 'https://github.com/aarav-sharma/algoviz-canvas',
        createdAt: '2026-09-05',
      },
    ],
    opportunities: [
      {
        id: 'opp-1',
        title: 'BuildAI Winter Hackathon 2026',
        organizer: 'DevFolio & Cloud Builders',
        category: 'Hackathon',
        deadline: '2026-12-12',
        mode: 'Remote',
        tags: ['Applied AI', 'Full-Stack Web Dev', 'Python', 'React Basics'],
        prizeOrOutcome: '$4,000 prize pool + fast-track internship interviews',
        url: 'https://devfolio.co',
      },
      {
        id: 'opp-2',
        title: 'OpenSource Campus Fellowship — Spring Cohort',
        organizer: 'OSS Collective',
        category: 'Fellowship',
        deadline: '2026-12-18',
        mode: 'Remote',
        tags: ['TypeScript', 'Git', 'Developer Tools', 'Full-Stack Web Dev'],
        prizeOrOutcome: '10-week mentored stipend ($1,200) contributing to OSS',
        url: 'https://github.com',
      },
      {
        id: 'opp-3',
        title: 'LLM Evaluation & RAG Engineering Lab',
        organizer: 'ACM Student Chapter',
        category: 'Workshop',
        deadline: '2026-12-09',
        mode: 'Hybrid',
        tags: ['Applied AI', 'Python', 'LLM Orchestration'],
        prizeOrOutcome: 'Hands-on certificate + benchmark starter repo',
        url: 'https://acm.org',
      },
      {
        id: 'opp-4',
        title: 'National Algorithmic Coding Cup',
        organizer: 'CodeChef Collegiate',
        category: 'Contest',
        deadline: '2026-12-21',
        mode: 'Remote',
        tags: ['Python', 'SQL', 'Algorithms'],
        prizeOrOutcome: 'National ranking + recruiter visibility',
        url: 'https://codechef.com',
      },
      {
        id: 'opp-5',
        title: 'FinTech & SaaS Product Sprint',
        organizer: 'NIT Entrepreneurship Cell',
        category: 'Hackathon',
        deadline: '2027-01-08',
        mode: 'In-Person',
        tags: ['Full-Stack Web Dev', 'React Basics', 'SQL'],
        prizeOrOutcome: 'Seed micro-grant + alumni founder mentorship',
        url: 'https://ecell.in',
      },
      {
        id: 'opp-6',
        title: 'Google Summer of Code Prep Bootcamp',
        organizer: 'GDSC Campus',
        category: 'Workshop',
        deadline: '2026-12-15',
        mode: 'In-Person',
        tags: ['Git', 'Python', 'JavaScript', 'Developer Tools'],
        prizeOrOutcome: '1:1 proposal review with past GSoC mentors',
        url: 'https://summerofcode.withgoogle.com',
      },
    ],
    identity: {
      linkedinHeadline:
        '2nd-Year CSE Undergrad | Building Full-Stack & Applied AI Tools (Python, React, SQL)',
      linkedinAbout:
        'I am a second-year Computer Science & Engineering student focused on turning applied AI concepts into fast, usable web software. So far I have shipped StudySync (used by 80+ classmates to index lecture notes) and AlgoViz, an interactive graph algorithm playground.\n\nRight now I am sharpening TypeScript, FastAPI, and retrieval-augmented generation workflows to prepare for Summer 2027 AI Product Engineering internships and winter hackathons.',
      resumeSummary:
        '2nd-year B.Tech CSE student with hands-on experience building full-stack React and Python applications. Built and shipped StudySync and AlgoViz while advancing into TypeScript, FastAPI, and structured LLM pipelines. Seeking a Summer 2027 software or AI product engineering internship.',
      updatedAt: '2026-12-03',
    },
    applications: [
      {
        id: 'app-1',
        company: 'DevFolio & Cloud Builders',
        role: 'BuildAI Winter Hackathon 2026',
        type: 'Hackathon',
        status: 'Saved',
        deadline: '2026-12-12',
        notes: 'Pitch SyllabusRAG using TypeScript + FastAPI',
        opportunityId: 'opp-1',
      },
      {
        id: 'app-2',
        company: 'ScaleStack Labs',
        role: 'Early-Talent Software Engineering Intern',
        type: 'Internship',
        status: 'Applied',
        deadline: '2026-12-28',
        notes: 'Submitted StudySync repo + LinkedIn profile',
      },
      {
        id: 'app-3',
        company: 'CampusTech Ventures',
        role: 'Student Product Engineering Fellow',
        type: 'Fellowship',
        status: 'Interview',
        deadline: '2026-12-16',
        notes: 'Technical + project walkthrough scheduled next week',
      },
    ],
    interviewSessions: [
      {
        id: 'int-1',
        role: 'AI Product Engineer Intern',
        category: 'Technical',
        question:
          'Walk through how you would prevent an LLM-powered study assistant from hallucinating answers when querying a student’s uploaded lecture PDFs.',
        answer:
          'I would chunk the PDFs into overlapping sections, store embeddings in a vector index, retrieve the top matching chunks first, and instruct the model to only cite facts from those retrieved chunks with page numbers.',
        feedback: {
          score: 84,
          strengths: [
            'Clear end-to-end RAG pipeline intuition (chunking, embeddings, top-k retrieval).',
            'Explicitly highlighted citation grounding to keep outputs verifiable.',
          ],
          improvements: [
            'Mention fallback behavior when retrieval similarity scores fall below a threshold (e.g., returning "Not found in notes").',
            'Add how you would evaluate retrieval quality using a small labeled test set.',
          ],
          sampleAnswer:
            'To minimize hallucinations, I use retrieval-augmented generation with strict grounding: split PDFs into 400-token overlapping chunks, run hybrid keyword + vector search, enforce a minimum similarity threshold so the app admits when notes lack an answer, and ask for structured JSON output with exact page citations.',
        },
        createdAt: '2026-12-02',
      },
    ],
    agentMessages: [
      {
        id: 'msg-welcome',
        role: 'agent',
        content:
          'Welcome back, Aarav. You completed your React Basics milestone in Week 1, and BuildAI Winter Hackathon closes on Dec 12. Focusing on TypeScript this week unlocks both your Week 1 milestone and a stronger hackathon submission.',
        topActions: [
          'Finish Week 1 TypeScript conversion milestone (6 hrs)',
          'Start Project Idea #1: SyllabusRAG to close your LLM & RAG gap',
          'Apply to BuildAI Winter Hackathon before Dec 12',
        ],
        actions: [
          {
            type: 'navigate_module',
            label: 'Open Week 1 Roadmap',
            targetValue: 'roadmap',
          },
          {
            type: 'navigate_module',
            label: 'Start SyllabusRAG Idea',
            targetValue: 'showcase',
          },
          {
            type: 'add_skill',
            label: 'Add TypeScript to Skills',
            targetValue: 'TypeScript',
          },
        ],
        timestamp: '2026-12-03T10:00:00',
      },
    ],
  };
}
