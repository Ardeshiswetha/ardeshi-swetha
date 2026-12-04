import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, Type} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({limit: '1mb'}));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY',
    ),
  });
});

app.post('/api/ai', async (req, res) => {
  const {task, payload} = req.body ?? {};
  const ai = getAiClient();

  if (!ai) {
    res.status(503).json({
      error:
        'GEMINI_API_KEY is not configured. Add it in Settings > Secrets (or .env) to run live AI generation.',
      code: 'API_KEY_MISSING',
    });
    return;
  }

  if (!task || typeof task !== 'string') {
    res.status(400).json({error: 'Missing AI task identifier.', code: 'BAD_REQUEST'});
    return;
  }

  try {
    let prompt = '';
    let systemInstruction =
      'You are CareerOS, a sharp, practical academic and engineering career advisor for college students. Be concise, concrete, realistic, and tailored strictly to the provided student profile.';
    let responseSchema: Record<string, unknown> | undefined;

    switch (task) {
      case 'discover': {
        prompt = `Given this college student profile and quiz preferences, recommend exactly 3 best-fit tech/career paths.
Student Profile: ${JSON.stringify(payload.profile)}
Quiz Answers: ${JSON.stringify(payload.quizAnswers)}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            paths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {type: Type.STRING},
                  title: {type: Type.STRING},
                  matchScore: {type: Type.INTEGER},
                  reason: {type: Type.STRING},
                  keySkills: {type: Type.ARRAY, items: {type: Type.STRING}},
                  demandOutlook: {type: Type.STRING},
                },
                required: [
                  'id',
                  'title',
                  'matchScore',
                  'reason',
                  'keySkills',
                  'demandOutlook',
                ],
              },
            },
          },
          required: ['paths'],
        };
        break;
      }

      case 'roadmap': {
        prompt = `Build a realistic 6-week learning and execution roadmap for this student targeting the chosen career path. Calibrate effort to ${payload.profile?.hoursPerWeek ?? 10} hours/week and skip fundamentals they already know.
Student Profile: ${JSON.stringify(payload.profile)}
Target Path: ${JSON.stringify(payload.chosenPath)}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            weeks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  weekNumber: {type: Type.INTEGER},
                  theme: {type: Type.STRING},
                  milestones: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: {type: Type.STRING},
                        title: {type: Type.STRING},
                        skillTag: {type: Type.STRING},
                        estimatedHours: {type: Type.INTEGER},
                      },
                      required: ['id', 'title', 'skillTag', 'estimatedHours'],
                    },
                  },
                },
                required: ['weekNumber', 'theme', 'milestones'],
              },
            },
          },
          required: ['weeks'],
        };
        break;
      }

      case 'upskill': {
        prompt = `Perform a skill-gap analysis comparing the student's current skills against the target career path. Identify 5 concrete skills to strengthen or acquire, and provide 2 real free high-quality resources (e.g., official docs, freeCodeCamp, CS50, fast.ai, Full Stack Open, MDN, Kaggle Learn) for each skill gap.
Student Current Skills: ${JSON.stringify(payload.profile?.skills ?? [])}
Target Path: ${JSON.stringify(payload.chosenPath)}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            gaps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {type: Type.STRING},
                  skill: {type: Type.STRING},
                  priority: {type: Type.STRING},
                  whyItMatters: {type: Type.STRING},
                  resources: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: {type: Type.STRING},
                        provider: {type: Type.STRING},
                        url: {type: Type.STRING},
                        duration: {type: Type.STRING},
                      },
                      required: ['title', 'provider', 'url', 'duration'],
                    },
                  },
                },
                required: ['id', 'skill', 'priority', 'whyItMatters', 'resources'],
              },
            },
          },
          required: ['gaps'],
        };
        break;
      }

      case 'project_ideas': {
        prompt = `Suggest 3 distinctive, resume-worthy portfolio project ideas tailored to close this student's current skill gaps for their target career path. Avoid generic todo apps or weather apps.
Student Profile: ${JSON.stringify(payload.profile)}
Target Path: ${JSON.stringify(payload.chosenPath)}
Skill Gaps: ${JSON.stringify(payload.skillGaps ?? [])}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: {type: Type.STRING},
                  title: {type: Type.STRING},
                  description: {type: Type.STRING},
                  targetGap: {type: Type.STRING},
                  difficulty: {type: Type.STRING},
                  estimatedHours: {type: Type.INTEGER},
                  techStack: {type: Type.ARRAY, items: {type: Type.STRING}},
                },
                required: [
                  'id',
                  'title',
                  'description',
                  'targetGap',
                  'difficulty',
                  'estimatedHours',
                  'techStack',
                ],
              },
            },
          },
          required: ['ideas'],
        };
        break;
      }

      case 'identity': {
        prompt = `Generate a sharp LinkedIn Headline, LinkedIn About section (2 concise paragraphs, first person, zero buzzwords), and a 3-sentence Resume Summary tailored to this student's profile, chosen path, skills, and showcased projects.
Student Profile: ${JSON.stringify(payload.profile)}
Target Path: ${JSON.stringify(payload.chosenPath)}
Projects: ${JSON.stringify(payload.projects ?? [])}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            linkedinHeadline: {type: Type.STRING},
            linkedinAbout: {type: Type.STRING},
            resumeSummary: {type: Type.STRING},
          },
          required: ['linkedinHeadline', 'linkedinAbout', 'resumeSummary'],
        };
        break;
      }

      case 'mock_interview_question': {
        prompt = `Generate 1 realistic internship interview question tailored to this student's target role and current skills. Specify whether it is Technical or Behavioral, and list 3 key points a strong answer should cover.
Target Role: ${payload.role}
Student Profile: ${JSON.stringify(payload.profile)}
Difficulty: ${payload.difficulty ?? 'Intermediate'}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            question: {type: Type.STRING},
            category: {type: Type.STRING},
            keyPoints: {type: Type.ARRAY, items: {type: Type.STRING}},
          },
          required: ['question', 'category', 'keyPoints'],
        };
        break;
      }

      case 'mock_interview_evaluate': {
        prompt = `Evaluate this college student's mock interview answer honestly and constructively. Score 0-100, list 2 concrete strengths, 2 actionable improvements, and provide a concise model answer.
Target Role: ${payload.role}
Question: ${payload.question}
Student Answer: ${payload.answer}
Student Skills: ${JSON.stringify(payload.skills ?? [])}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            score: {type: Type.INTEGER},
            strengths: {type: Type.ARRAY, items: {type: Type.STRING}},
            improvements: {type: Type.ARRAY, items: {type: Type.STRING}},
            sampleAnswer: {type: Type.STRING},
          },
          required: ['score', 'strengths', 'improvements', 'sampleAnswer'],
        };
        break;
      }

      case 'agent_chat': {
        systemInstruction = `You are the CareerOS AI Career Agent. You connect every module of the student's Career Operating System.
You have live access to their full student profile, chosen career path, roadmap milestones (with IDs), skill gaps, portfolio projects, upcoming opportunities (with IDs), and job/internship applications.
Give sharp, proactive, specific next-step advice referencing their actual milestones, projects, skills, and deadlines by name.
Whenever helpful, include 1-3 structured executable actions in the "actions" array so the student can trigger real updates with one click:
- tick_roadmap_item: set targetValue to an existing uncompleted milestone ID from context.roadmap
- add_skill: set targetValue to a concise skill name not yet in context.profile.skills
- track_opportunity: set targetValue to an existing opportunity ID from context.opportunities
- navigate_module: set targetValue to one of: dashboard, discover, roadmap, upskill, showcase, opportunities, identity, internships`;

        prompt = `Live CareerOS State:
${JSON.stringify(payload.context)}

User Message: ${payload.message}`;
        responseSchema = {
          type: Type.OBJECT,
          properties: {
            reply: {type: Type.STRING},
            topActions: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description: 'Up to 3 concise next steps for today.',
            },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: {type: Type.STRING},
                  label: {type: Type.STRING},
                  targetValue: {type: Type.STRING},
                },
                required: ['type', 'label', 'targetValue'],
              },
            },
          },
          required: ['reply', 'topActions', 'actions'],
        };
        break;
      }

      default:
        res.status(400).json({error: `Unknown AI task: ${task}`, code: 'UNKNOWN_TASK'});
        return;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema,
      },
    });

    const text = (response.text ?? '{}').trim();
    const data = JSON.parse(text);
    res.json({ok: true, data});
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected AI service error';
    console.error('[/api/ai] Error:', message);
    res.status(502).json({
      error: message,
      code: 'AI_UPSTREAM_ERROR',
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerOS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
