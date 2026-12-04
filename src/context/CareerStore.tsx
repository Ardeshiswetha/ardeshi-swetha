import React, {createContext, useContext, useEffect, useState} from 'react';
import {createSeedState} from '../data/seedData';
import type {
  AgentAction,
  AgentMessage,
  ApplicationItem,
  ApplicationStatus,
  CareerOSState,
  CareerPath,
  InterviewSession,
  ModuleId,
  PortfolioProject,
  ProfessionalIdentity,
  ProjectIdea,
  QuizAnswers,
  RoadmapWeek,
  SkillGap,
  StudentProfile,
} from '../types/career';

const STORAGE_KEY = 'careeros_state_v1';

interface CareerStoreContextValue {
  state: CareerOSState;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  showOnboarding: boolean;
  setShowOnboarding: (open: boolean) => void;
  agentDrawerOpen: boolean;
  setAgentDrawerOpen: (open: boolean) => void;
  lastActionToast: string | null;
  dismissToast: () => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  updateQuizAnswers: (answers: QuizAnswers) => void;
  setCareerPaths: (paths: CareerPath[], selectFirst?: boolean) => void;
  selectCareerPath: (pathId: string) => void;
  setRoadmap: (weeks: RoadmapWeek[]) => void;
  toggleMilestone: (milestoneId: string, forceValue?: boolean) => void;
  setSkillGaps: (gaps: SkillGap[]) => void;
  updateSkillGapStatus: (gapId: string, status: SkillGap['status']) => void;
  addSkillToProfile: (skill: string) => void;
  removeSkillFromProfile: (skill: string) => void;
  setProjectIdeas: (ideas: ProjectIdea[]) => void;
  addProject: (project: Omit<PortfolioProject, 'id' | 'createdAt'>) => void;
  deleteProject: (projectId: string) => void;
  updateIdentity: (identity: Partial<ProfessionalIdentity>) => void;
  trackOpportunity: (opportunityId: string) => void;
  addApplication: (item: Omit<ApplicationItem, 'id'>) => void;
  updateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  deleteApplication: (appId: string) => void;
  addInterviewSession: (session: Omit<InterviewSession, 'id' | 'createdAt'>) => void;
  appendAgentMessage: (msg: Omit<AgentMessage, 'id' | 'timestamp'>) => void;
  executeAgentAction: (messageId: string, actionIndex: number, action: AgentAction) => void;
  resetDemo: () => void;
}

const CareerStoreContext = createContext<CareerStoreContextValue | null>(null);

function loadInitialState(): CareerOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as CareerOSState;
    if (!parsed?.profile?.name || !Array.isArray(parsed.roadmap)) {
      return createSeedState();
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export function CareerStoreProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<CareerOSState>(loadInitialState);
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [agentDrawerOpen, setAgentDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true,
  );
  const [lastActionToast, setLastActionToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const notify = (msg: string) => {
    setLastActionToast(msg);
  };

  useEffect(() => {
    if (!lastActionToast) return;
    const timer = window.setTimeout(() => setLastActionToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [lastActionToast]);

  const updateProfile = (updates: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {...prev.profile, ...updates},
    }));
  };

  const updateQuizAnswers = (answers: QuizAnswers) => {
    setState((prev) => ({...prev, quizAnswers: answers}));
  };

  const setCareerPaths = (paths: CareerPath[], selectFirst = true) => {
    setState((prev) => ({
      ...prev,
      careerPaths: paths,
      selectedPathId: selectFirst && paths[0] ? paths[0].id : prev.selectedPathId,
    }));
  };

  const selectCareerPath = (pathId: string) => {
    setState((prev) => ({...prev, selectedPathId: pathId}));
    const found = state.careerPaths.find((p) => p.id === pathId);
    if (found) notify(`Selected target path: ${found.title}`);
  };

  const setRoadmap = (weeks: RoadmapWeek[]) => {
    setState((prev) => ({...prev, roadmap: weeks}));
  };

  const toggleMilestone = (milestoneId: string, forceValue?: boolean) => {
    let toggledTitle = '';
    let nextCompleted = false;
    setState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((week) => ({
        ...week,
        milestones: week.milestones.map((m) => {
          if (m.id !== milestoneId) return m;
          nextCompleted = forceValue !== undefined ? forceValue : !m.completed;
          toggledTitle = m.title;
          return {...m, completed: nextCompleted};
        }),
      })),
    }));
    if (toggledTitle) {
      notify(
        nextCompleted
          ? `Completed milestone: ${toggledTitle}`
          : `Reopened milestone: ${toggledTitle}`,
      );
    }
  };

  const setSkillGaps = (gaps: SkillGap[]) => {
    setState((prev) => {
      const lowerSkills = new Set(prev.profile.skills.map((s) => s.toLowerCase()));
      const synced = gaps.map((g) => ({
        ...g,
        status: lowerSkills.has(g.skill.toLowerCase()) ? 'mastered' : g.status,
      }));
      return {...prev, skillGaps: synced};
    });
  };

  const updateSkillGapStatus = (gapId: string, status: SkillGap['status']) => {
    setState((prev) => {
      const targetGap = prev.skillGaps.find((g) => g.id === gapId);
      let nextSkills = prev.profile.skills;
      if (targetGap && status === 'mastered') {
        const exists = prev.profile.skills.some(
          (s) => s.toLowerCase() === targetGap.skill.toLowerCase(),
        );
        if (!exists) {
          nextSkills = [...prev.profile.skills, targetGap.skill];
        }
      }
      return {
        ...prev,
        profile: {...prev.profile, skills: nextSkills},
        skillGaps: prev.skillGaps.map((g) => (g.id === gapId ? {...g, status} : g)),
      };
    });
    if (status === 'mastered') {
      notify('Skill marked mastered and added to your profile.');
    }
  };

  const addSkillToProfile = (skill: string) => {
    const clean = skill.trim();
    if (!clean) return;
    setState((prev) => {
      const exists = prev.profile.skills.some(
        (s) => s.toLowerCase() === clean.toLowerCase(),
      );
      const nextSkills = exists ? prev.profile.skills : [...prev.profile.skills, clean];
      const nextGaps = prev.skillGaps.map((g) =>
        g.skill.toLowerCase() === clean.toLowerCase()
          ? {...g, status: 'mastered' as const}
          : g,
      );
      return {
        ...prev,
        profile: {...prev.profile, skills: nextSkills},
        skillGaps: nextGaps,
      };
    });
    notify(`Added skill to profile: ${clean}`);
  };

  const removeSkillFromProfile = (skill: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        skills: prev.profile.skills.filter((s) => s !== skill),
      },
    }));
  };

  const setProjectIdeas = (ideas: ProjectIdea[]) => {
    setState((prev) => ({...prev, projectIdeas: ideas}));
  };

  const addProject = (project: Omit<PortfolioProject, 'id' | 'createdAt'>) => {
    const newProj: PortfolioProject = {
      ...project,
      id: `proj-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      projects: [newProj, ...prev.projects],
    }));
    notify(`Added project "${project.title}" to your portfolio`);
  };

  const deleteProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  };

  const updateIdentity = (identity: Partial<ProfessionalIdentity>) => {
    setState((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        ...identity,
        updatedAt: new Date().toISOString().slice(0, 10),
      },
    }));
  };

  const trackOpportunity = (opportunityId: string) => {
    const opp = state.opportunities.find((o) => o.id === opportunityId);
    if (!opp) return;
    const already = state.applications.some((a) => a.opportunityId === opportunityId);
    if (already) {
      notify(`"${opp.title}" is already in your tracker`);
      return;
    }
    const type: ApplicationItem['type'] =
      opp.category === 'Hackathon'
        ? 'Hackathon'
        : opp.category === 'Fellowship'
          ? 'Fellowship'
          : 'Internship';
    const newApp: ApplicationItem = {
      id: `app-${Date.now()}`,
      company: opp.organizer,
      role: opp.title,
      type,
      status: 'Saved',
      deadline: opp.deadline,
      notes: opp.prizeOrOutcome,
      opportunityId: opp.id,
    };
    setState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
    }));
    notify(`Tracked "${opp.title}" in Internships & Tracker`);
  };

  const addApplication = (item: Omit<ApplicationItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      applications: [{...item, id: `app-${Date.now()}`}, ...prev.applications],
    }));
    notify(`Added "${item.role}" at ${item.company}`);
  };

  const updateApplicationStatus = (appId: string, status: ApplicationStatus) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === appId ? {...a, status} : a,
      ),
    }));
  };

  const deleteApplication = (appId: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== appId),
    }));
  };

  const addInterviewSession = (
    session: Omit<InterviewSession, 'id' | 'createdAt'>,
  ) => {
    const entry: InterviewSession = {
      ...session,
      id: `int-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      interviewSessions: [entry, ...prev.interviewSessions],
    }));
  };

  const appendAgentMessage = (
    msg: Omit<AgentMessage, 'id' | 'timestamp'>,
  ) => {
    const entry: AgentMessage = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      agentMessages: [...prev.agentMessages, entry],
    }));
  };

  const executeAgentAction = (
    messageId: string,
    actionIndex: number,
    action: AgentAction,
  ) => {
    switch (action.type) {
      case 'tick_roadmap_item':
        toggleMilestone(action.targetValue, true);
        break;
      case 'add_skill':
        addSkillToProfile(action.targetValue);
        break;
      case 'track_opportunity':
        trackOpportunity(action.targetValue);
        break;
      case 'navigate_module': {
        const valid: ModuleId[] = [
          'dashboard',
          'discover',
          'roadmap',
          'upskill',
          'showcase',
          'opportunities',
          'identity',
          'internships',
          'agent',
        ];
        if (valid.includes(action.targetValue as ModuleId)) {
          setActiveModule(action.targetValue as ModuleId);
        }
        break;
      }
    }

    setState((prev) => ({
      ...prev,
      agentMessages: prev.agentMessages.map((m) =>
        m.id === messageId && m.actions
          ? {
              ...m,
              actions: m.actions.map((a, idx) =>
                idx === actionIndex ? {...a, executed: true} : a,
              ),
            }
          : m,
      ),
    }));
  };

  const resetDemo = () => {
    const fresh = createSeedState();
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setActiveModule('dashboard');
    setShowOnboarding(false);
    notify('Demo reset to 2nd-year CSE student profile (Aarav Sharma)');
  };

  return (
    <CareerStoreContext.Provider
      value={{
        state,
        activeModule,
        setActiveModule,
        showOnboarding,
        setShowOnboarding,
        agentDrawerOpen,
        setAgentDrawerOpen,
        lastActionToast,
        dismissToast: () => setLastActionToast(null),
        updateProfile,
        updateQuizAnswers,
        setCareerPaths,
        selectCareerPath,
        setRoadmap,
        toggleMilestone,
        setSkillGaps,
        updateSkillGapStatus,
        addSkillToProfile,
        removeSkillFromProfile,
        setProjectIdeas,
        addProject,
        deleteProject,
        updateIdentity,
        trackOpportunity,
        addApplication,
        updateApplicationStatus,
        deleteApplication,
        addInterviewSession,
        appendAgentMessage,
        executeAgentAction,
        resetDemo,
      }}>
      {children}
    </CareerStoreContext.Provider>
  );
}

export function useCareerStore(): CareerStoreContextValue {
  const ctx = useContext(CareerStoreContext);
  if (!ctx) {
    throw new Error('useCareerStore must be used inside CareerStoreProvider');
  }
  return ctx;
}
