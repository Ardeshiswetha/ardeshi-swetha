import React, {useState} from 'react';
import {Plus, X} from 'lucide-react';
import {useCareerStore} from '../context/CareerStore';

const SUGGESTED_INTERESTS = [
  'Applied AI',
  'Full-Stack Web Dev',
  'Developer Tools',
  'Data Science',
  'Cloud & DevOps',
  'Cybersecurity',
  'Mobile Apps',
  'UI/UX Engineering',
];

const SUGGESTED_SKILLS = [
  'Python',
  'JavaScript',
  'TypeScript',
  'React Basics',
  'HTML/CSS',
  'SQL',
  'Git',
  'C++',
  'Java',
  'Node.js',
  'Docker',
];

export function OnboardingModal() {
  const {state, showOnboarding, setShowOnboarding, updateProfile} =
    useCareerStore();

  const [name, setName] = useState(state.profile.name);
  const [branch, setBranch] = useState(state.profile.branch);
  const [year, setYear] = useState(state.profile.year);
  const [college, setCollege] = useState(state.profile.college);
  const [interests, setInterests] = useState<string[]>(state.profile.interests);
  const [skills, setSkills] = useState<string[]>(state.profile.skills);
  const [goals, setGoals] = useState(state.profile.goals);
  const [hoursPerWeek, setHoursPerWeek] = useState(state.profile.hoursPerWeek);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  if (!showOnboarding) return null;

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  };

  const toggleSkill = (item: string) => {
    setSkills((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item],
    );
  };

  const handleAddSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!skills.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setSkills((prev) => [...prev, clean]);
    }
    setSkillInput('');
  };

  const handleAddInterest = () => {
    const clean = interestInput.trim();
    if (!clean) return;
    if (!interests.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      setInterests((prev) => [...prev, clean]);
    }
    setInterestInput('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || 'Student',
      branch: branch.trim() || 'Computer Science',
      year,
      college: college.trim() || 'University',
      interests,
      skills,
      goals: goals.trim(),
      hoursPerWeek,
      onboarded: true,
    });
    setShowOnboarding(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 sticky top-0 bg-white z-10">
          <div>
            <h2
              id="onboarding-title"
              className="text-lg font-semibold text-slate-900">
              Student Profile & Onboarding
            </h2>
            <p className="text-xs text-slate-500">
              Every CareerOS module adapts to these details in real time.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOnboarding(false)}
            aria-label="Close onboarding"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Full Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Current Year
              </span>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600">
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Masters">Masters</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                Branch / Major
              </span>
              <input
                type="text"
                required
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">
                College / University
              </span>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
              />
            </label>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Career Interests
            </span>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {Array.from(new Set([...SUGGESTED_INTERESTS, ...interests])).map(
                (item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}>
                      {item}
                    </button>
                  );
                },
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddInterest();
                  }
                }}
                placeholder="Add another interest..."
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleAddInterest}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-2">
              Current Skills
            </span>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {Array.from(new Set([...SUGGESTED_SKILLS, ...skills])).map(
                (item) => {
                  const active = skills.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleSkill(item)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}>
                      {item}
                    </button>
                  );
                },
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add custom skill tag (e.g. PyTorch, Figma)..."
                className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Primary Career Goal
            </span>
            <textarea
              rows={2}
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:border-blue-600"
            />
          </label>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-700">
                Available Study & Build Time
              </span>
              <span className="font-mono text-xs font-medium text-blue-600 tabular-nums">
                {hoursPerWeek} hrs / week
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={30}
              step={1}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mt-1">
              <span>4 hrs/wk</span>
              <span>15 hrs/wk</span>
              <span>30 hrs/wk</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowOnboarding(false)}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0">
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0">
              Save & Sync CareerOS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
