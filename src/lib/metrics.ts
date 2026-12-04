import type {
  CareerOSState,
  CareerPath,
  ModuleId,
  Opportunity,
  StudentProfile,
} from '../types/career';

export interface ReadinessBreakdown {
  total: number;
  skillsScore: number; // /25
  roadmapScore: number; // /30
  projectsScore: number; // /25
  executionScore: number; // /20
}

export function computeReadinessMetrics(state: CareerOSState): ReadinessBreakdown {
  const masteredGaps = state.skillGaps.filter((g) => g.status === 'mastered').length;
  const skillCount = state.profile.skills.length + masteredGaps;
  const skillsScore = Math.min(25, Math.round((skillCount / 10) * 25));

  const allMilestones = state.roadmap.flatMap((w) => w.milestones);
  const completedMilestones = allMilestones.filter((m) => m.completed).length;
  const roadmapScore =
    allMilestones.length > 0
      ? Math.round((completedMilestones / allMilestones.length) * 30)
      : 0;

  const projectsScore = Math.min(25, Math.round((state.projects.length / 3) * 25));

  const activeApps = state.applications.filter((a) => a.status !== 'Saved').length;
  const interviewBonus = state.interviewSessions.length > 0 ? 8 : 0;
  const executionScore = Math.min(20, activeApps * 4 + interviewBonus);

  return {
    total: Math.min(100, skillsScore + roadmapScore + projectsScore + executionScore),
    skillsScore,
    roadmapScore,
    projectsScore,
    executionScore,
  };
}

export function computeOpportunityFit(
  opportunity: Opportunity,
  profile: StudentProfile,
  chosenPath?: CareerPath,
): number {
  const userTokens = new Set(
    [
      ...profile.interests,
      ...profile.skills,
      ...(chosenPath?.keySkills ?? []),
    ].map((s) => s.toLowerCase()),
  );

  let matches = 0;
  for (const tag of opportunity.tags) {
    const lowerTag = tag.toLowerCase();
    for (const token of userTokens) {
      if (token.includes(lowerTag) || lowerTag.includes(token)) {
        matches += 1;
        break;
      }
    }
  }

  const ratio = opportunity.tags.length > 0 ? matches / opportunity.tags.length : 0.5;
  return Math.min(98, Math.max(58, Math.round(58 + ratio * 38)));
}

export function computeModuleProgress(state: CareerOSState): Record<
  Exclude<ModuleId, 'dashboard' | 'agent'>,
  {percent: number; label: string}
> {
  const allMilestones = state.roadmap.flatMap((w) => w.milestones);
  const doneMilestones = allMilestones.filter((m) => m.completed).length;
  const roadmapPct =
    allMilestones.length > 0
      ? Math.round((doneMilestones / allMilestones.length) * 100)
      : 0;

  const masteredOrLearning = state.skillGaps.filter(
    (g) => g.status === 'mastered' || g.status === 'learning',
  ).length;
  const upskillPct =
    state.skillGaps.length > 0
      ? Math.round(
          (state.skillGaps.reduce(
            (acc, g) =>
              acc + (g.status === 'mastered' ? 1 : g.status === 'learning' ? 0.5 : 0),
            0,
          ) /
            state.skillGaps.length) *
            100,
        )
      : 100;

  const showcasePct = Math.min(100, Math.round((state.projects.length / 3) * 100));

  const trackedOpps = state.applications.filter((a) => Boolean(a.opportunityId)).length;
  const oppPct = Math.min(100, trackedOpps * 35);

  const identityPct =
    (state.identity.linkedinHeadline.trim() ? 34 : 0) +
    (state.identity.linkedinAbout.trim() ? 33 : 0) +
    (state.identity.resumeSummary.trim() ? 33 : 0);

  const internshipsPct = Math.min(
    100,
    state.applications.length * 20 + state.interviewSessions.length * 25,
  );

  return {
    discover: {
      percent: state.selectedPathId ? 100 : 40,
      label: state.selectedPathId ? 'Path selected' : 'Quiz ready',
    },
    roadmap: {
      percent: roadmapPct,
      label: `${doneMilestones}/${allMilestones.length} done`,
    },
    upskill: {
      percent: upskillPct,
      label: `${masteredOrLearning}/${state.skillGaps.length} active`,
    },
    showcase: {
      percent: showcasePct,
      label: `${state.projects.length}/3 shipped`,
    },
    opportunities: {
      percent: oppPct,
      label: `${trackedOpps} tracked`,
    },
    identity: {
      percent: identityPct,
      label: identityPct === 100 ? 'Ready to copy' : 'Drafting',
    },
    internships: {
      percent: internshipsPct,
      label: `${state.applications.length} tracked`,
    },
  };
}

export function getProactiveRecommendations(state: CareerOSState): Array<{
  id: string;
  text: string;
  module: ModuleId;
  actionLabel: string;
}> {
  const recs: Array<{
    id: string;
    text: string;
    module: ModuleId;
    actionLabel: string;
  }> = [];

  const nextMilestone = state.roadmap
    .flatMap((w) => w.milestones.map((m) => ({...m, weekNumber: w.weekNumber})))
    .find((m) => !m.completed);

  if (nextMilestone) {
    recs.push({
      id: 'rec-roadmap',
      text: `Week ${nextMilestone.weekNumber} next step: ${nextMilestone.title} (${nextMilestone.estimatedHours}h).`,
      module: 'roadmap',
      actionLabel: 'Open Roadmap',
    });
  }

  const topGap = state.skillGaps.find((g) => g.status !== 'mastered');
  if (topGap && state.projectIdeas.length > 0) {
    const matchingIdea =
      state.projectIdeas.find((p) =>
        p.targetGap.toLowerCase().includes(topGap.skill.toLowerCase().split(' ')[0]),
      ) ?? state.projectIdeas[0];
    recs.push({
      id: 'rec-project',
      text: `Close your ${topGap.skill} gap by starting "${matchingIdea.title}".`,
      module: 'showcase',
      actionLabel: 'View Project Idea',
    });
  }

  const chosenPath = state.careerPaths.find((p) => p.id === state.selectedPathId);
  const sortedOpps = [...state.opportunities].sort(
    (a, b) =>
      computeOpportunityFit(b, state.profile, chosenPath) -
      computeOpportunityFit(a, state.profile, chosenPath),
  );
  if (sortedOpps[0]) {
    const fit = computeOpportunityFit(sortedOpps[0], state.profile, chosenPath);
    recs.push({
      id: 'rec-opp',
      text: `${sortedOpps[0].title} is a ${fit}% match — deadline ${sortedOpps[0].deadline}.`,
      module: 'opportunities',
      actionLabel: 'Inspect Opportunity',
    });
  }

  if (recs.length < 3) {
    recs.push({
      id: 'rec-interview',
      text: 'Practice a 5-minute mock interview round tailored to your target role.',
      module: 'internships',
      actionLabel: 'Practice Interview',
    });
  }

  return recs.slice(0, 3);
}
