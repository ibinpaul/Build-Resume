import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { StatCard } from '../../components/dashboard/StatCard';
import { ProfileProgressCard } from '../../components/dashboard/ProfileProgressCard';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('master_profile');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      fullName: user?.fullName || 'Developer',
      email: user?.email || '',
      phone: '+1 (555) 019-2834',
      summary: 'Full-stack software engineer with expertise in React, Node.js, and cloud systems.',
      experiences: [],
      education: [{ school: 'State University', degree: 'B.S. CS' }],
      projects: [],
      skills: ['React', 'JavaScript', 'Tailwind', 'Node.js'],
      achievements: [],
      avatarUrl: '',
      githubUsername: user?.githubUsername || '',
    };
  });

  const [isLoadingGithub, setIsLoadingGithub] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('master_profile');
      if (saved) setProfile(JSON.parse(saved));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem('master_profile', JSON.stringify(updated));
  };

  // 1. Edit Phone
  const handleEditPhone = () => {
    const newPhone = prompt("Enter your updated phone number:", profile.phone || '');
    if (newPhone === null) return;
    saveProfile({ ...profile, phone: newPhone.trim() });
  };

  // 2. Connect or Change GitHub
  const handleConnectGithub = async () => {
    const username = prompt("Enter your GitHub username (or leave blank to cancel):", profile.githubUsername || '');
    if (username === null) return;

    if (!username.trim()) {
      handleRemoveGithub();
      return;
    }

    setIsLoadingGithub(true);
    try {
      const ghRes = await fetch(`https://api.github.com/users/${username.trim()}/repos?sort=updated&per_page=6`);
      if (!ghRes.ok) throw new Error('GitHub user not found.');
      const repos = await ghRes.json();
      const githubProjects = repos.map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description || 'No description provided.',
        url: repo.html_url,
        stars: repo.stargazers_count,
        language: repo.language || 'JavaScript',
      }));

      saveProfile({ ...profile, githubUsername: username.trim(), projects: githubProjects });
    } catch (err) {
      alert(`Error fetching GitHub data: ${err.message}`);
    } finally {
      setIsLoadingGithub(false);
    }
  };

  // 3. Remove / Disconnect GitHub Completely
  const handleRemoveGithub = () => {
    saveProfile({ ...profile, githubUsername: '', projects: [] });
  };

  // Skills
  const handleAddSkills = () => {
    const input = prompt("Enter new skills separated by commas (e.g., Docker, Python, AWS):");
    if (!input) return;
    const newSkills = input.split(',').map((s) => s.trim()).filter(Boolean);
    const updatedSkills = Array.from(new Set([...(profile.skills || []), ...newSkills]));
    saveProfile({ ...profile, skills: updatedSkills });
  };

  const handleEditSkill = (oldSkill) => {
    const newSkillName = prompt("Edit skill name:", oldSkill);
    if (!newSkillName || newSkillName.trim() === '') return;
    const updatedSkills = (profile.skills || []).map((s) => (s === oldSkill ? newSkillName.trim() : s));
    saveProfile({ ...profile, skills: updatedSkills });
  };

  const handleDeleteSkill = (skillToDelete) => {
    const updatedSkills = (profile.skills || []).filter((s) => s !== skillToDelete);
    saveProfile({ ...profile, skills: updatedSkills });
  };

  // Achievements
  const handleAddAchievements = () => {
    const title = prompt("Enter Achievement/Award Title (e.g., 1st Place Hackathon Winner / Dean's List):");
    if (!title) return;
    const customDate = prompt("Enter Year or Date (Optional - e.g., 2024 or May 2023). Leave empty to omit:");
    const newAchievement = { id: Date.now(), title, date: customDate ? customDate.trim() : '' };
    saveProfile({ ...profile, achievements: [...(profile.achievements || []), newAchievement] });
  };

  const handleEditAchievement = (ach) => {
    const newTitle = prompt("Edit Achievement Title:", ach.title);
    if (!newTitle) return;
    const newDate = prompt("Edit Date/Year (Optional):", ach.date || '');
    const updated = (profile.achievements || []).map((item) =>
      item.id === ach.id ? { ...item, title: newTitle.trim(), date: newDate ? newDate.trim() : '' } : item
    );
    saveProfile({ ...profile, achievements: updated });
  };

  const handleDeleteAchievement = (id) => {
    const updatedAchievements = (profile.achievements || []).filter((a) => a.id !== id);
    saveProfile({ ...profile, achievements: updatedAchievements });
  };

  // Work Experience
  const handleAddExperience = () => {
    const company = prompt("Enter Company/Organization Name:");
    if (!company) return;
    const role = prompt("Enter Job Title/Role (e.g. Frontend Intern / Software Engineer):") || 'Software Engineer';
    const dates = prompt("Enter Date Range (e.g., Jan 2023 - Present or 2022 - 2023):") || '2023 – Present';
    const highlightInput = prompt("Enter key responsibilities or bullet points (separated by semicolons ';'):");
    const highlights = highlightInput
      ? highlightInput.split(';').map((h) => h.trim()).filter(Boolean)
      : ['Contributed to key projects and core deliverables.'];

    const newExp = { id: Date.now(), company, role, startDate: dates, highlights };
    saveProfile({ ...profile, experiences: [...(profile.experiences || []), newExp] });
  };

  const handleEditExperience = (exp) => {
    const newCompany = prompt("Edit Company Name:", exp.company) || exp.company;
    const newRole = prompt("Edit Role / Job Title:", exp.role) || exp.role;
    const newDates = prompt("Edit Date Range:", exp.startDate) || exp.startDate;
    const currentHighlights = (exp.highlights || []).join('; ');
    const highlightInput = prompt("Edit responsibilities (separated by semicolons ';'):", currentHighlights);
    const highlights = highlightInput
      ? highlightInput.split(';').map((h) => h.trim()).filter(Boolean)
      : exp.highlights;

    const updated = (profile.experiences || []).map((item) =>
      item.id === exp.id || item === exp
        ? { ...item, company: newCompany, role: newRole, startDate: newDates, highlights }
        : item
    );
    saveProfile({ ...profile, experiences: updated });
  };

  const handleDeleteExperience = (id) => {
    const updatedExp = (profile.experiences || []).filter((e) => (e.id || e) !== id);
    saveProfile({ ...profile, experiences: updatedExp });
  };

  const handleDeleteProject = (id) => {
    const updatedProjects = (profile.projects || []).filter((p) => p.id !== id);
    saveProfile({ ...profile, projects: updatedProjects });
  };

  const handleUploadPhoto = () => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        saveProfile({ ...profile, avatarUrl: uploadEvent.target.result });
      };
      reader.readAsDataURL(file);
    };
    fileInput.click();
  };

  const projects = profile.projects || [];
  const achievements = profile.achievements || [];
  const experiences = profile.experiences || [];
  const skills = profile.skills || [];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 bg-zinc-950 min-h-screen text-zinc-100">
      {/* Header Banner */}
      <div className="relative overflow-hidden p-6 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-5 z-10">
          <div className="relative group cursor-pointer" onClick={handleUploadPhoto}>
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Profile"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-500 shadow-[0_0_15px_rgba(34,211,238,0.3)] transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-2xl text-zinc-400 group-hover:border-cyan-500 transition-colors">
                📷
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-cyan-300 font-bold tracking-wider uppercase">
              Edit
            </div>
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              Welcome back, {user?.fullName?.split(' ')[0] || 'Developer'} 👋
            </h1>
            <p className="text-xs text-zinc-400 flex items-center gap-2 mt-1">
              <span>📱 {profile.phone || 'No phone set'}</span>
              <button
                type="button"
                onClick={handleEditPhone}
                className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer underline underline-offset-2"
              >
                Change Phone
              </button>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 z-10">
          {profile.githubUsername ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConnectGithub}
                className="px-3.5 py-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/20 transition-all cursor-pointer flex items-center gap-1.5"
              >
                ⚡ @{profile.githubUsername} (Change)
              </button>
              <button
                type="button"
                onClick={handleRemoveGithub}
                className="px-2.5 py-2 rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-red-400 text-xs font-bold transition-all cursor-pointer"
                title="Remove GitHub account from profile"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConnectGithub}
              disabled={isLoadingGithub}
              className="px-4 py-2 rounded-xl border border-zinc-700/80 bg-zinc-900 text-zinc-200 text-xs font-semibold hover:bg-zinc-800 hover:border-cyan-500/50 transition-all cursor-pointer flex items-center gap-2 shadow-sm active:scale-95"
            >
              {isLoadingGithub ? 'Loading...' : '⚡ Sync GitHub'}
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/builder')}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-zinc-950 text-xs font-bold hover:brightness-110 transition-all cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.25)] active:scale-95"
          >
            + Generate Resume
          </button>
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Work Experience" value={experiences.length.toString()} subtitle="Added Positions" badgeText={`${experiences.length} Roles`} />
        <StatCard title="Ingested Repos" value={projects.length.toString()} subtitle="GitHub Projects" badgeText={profile.githubUsername ? `@${profile.githubUsername}` : "Not Synced"} />
        <StatCard title="Achievements" value={achievements.length.toString()} subtitle="Key Honours & Awards" badgeText={`${achievements.length} Added`} />
        <StatCard title="Contact Phone" value={profile.phone ? "Configured" : "None"} subtitle={profile.phone || "Click to add"} badgeText={profile.phone ? "Active" : "Optional"} />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <ProfileProgressCard
            onAddSkills={handleAddSkills}
            onAddAchievements={handleAddAchievements}
            onAddExperience={handleAddExperience}
          />

          {/* Render Work Experience */}
          {experiences.length > 0 && (
            <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 text-zinc-100 shadow-xl">
              <h3 className="text-sm font-bold tracking-wide uppercase text-zinc-400 mb-4 flex items-center gap-2">
                <span>💼</span> Work Experience ({experiences.length})
              </h3>
              <div className="space-y-3">
                {experiences.map((exp, idx) => (
                  <div key={exp.id || idx} className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80 text-xs relative group transition-all hover:border-zinc-700">
                    <div className="absolute top-3 right-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleEditExperience(exp)}
                        className="text-cyan-400 hover:text-cyan-300 font-bold text-[11px] cursor-pointer px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp.id || exp)}
                        className="text-zinc-500 hover:text-red-400 font-bold text-[11px] cursor-pointer px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                      >
                        🗑️ Remove
                      </button>
                    </div>
                    <div className="flex justify-between font-semibold text-zinc-200 pr-28">
                      <span className="text-sm">{exp.role} — <span className="text-cyan-400">{exp.company}</span></span>
                      <span className="text-zinc-500 font-medium">{exp.startDate}</span>
                    </div>
                    {exp.highlights?.length > 0 && (
                      <ul className="list-disc pl-4 text-zinc-400 mt-2 space-y-1 text-xs">
                        {exp.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GitHub Repositories (Only if connected) */}
          {projects.length > 0 && (
            <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 text-zinc-100 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold tracking-wide uppercase text-zinc-400 flex items-center gap-2">
                  <span>⚡</span> GitHub Projects ({projects.length})
                </h3>
                <button
                  type="button"
                  onClick={handleRemoveGithub}
                  className="text-zinc-500 hover:text-red-400 text-xs font-semibold cursor-pointer"
                >
                  Clear All Projects
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-3.5 bg-zinc-950/80 rounded-xl border border-zinc-800/80 text-xs flex flex-col justify-between relative group hover:border-zinc-700 transition-all">
                    <div>
                      <div className="flex items-center justify-between font-semibold text-zinc-200">
                        <span className="truncate pr-2 font-bold">{proj.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] px-2 py-0.5 bg-zinc-900 text-cyan-400 border border-cyan-500/30 rounded-full font-mono">
                            {proj.language}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity font-bold text-xs cursor-pointer px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      <p className="text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">{proj.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Render Achievements */}
          {achievements.length > 0 && (
            <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 text-zinc-100 shadow-xl">
              <h3 className="text-sm font-bold tracking-wide uppercase text-zinc-400 mb-4 flex items-center gap-2">
                <span>🏆</span> Honours & Achievements ({achievements.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="p-3.5 bg-zinc-950/80 rounded-xl border border-zinc-800/80 text-xs flex items-center justify-between relative group hover:border-zinc-700 transition-all">
                    <div>
                      <div className="font-semibold text-zinc-200">{ach.title}</div>
                      {ach.date && <div className="text-zinc-500 text-[11px] mt-0.5">{ach.date}</div>}
                    </div>
                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleEditAchievement(ach)}
                        className="text-cyan-400 hover:text-cyan-300 font-bold text-[11px] cursor-pointer px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteAchievement(ach.id)}
                        className="text-zinc-500 hover:text-red-400 font-bold text-[11px] cursor-pointer px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Skills */}
        <div className="flex flex-col gap-4">
          <div className="p-5 rounded-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 text-zinc-100 shadow-xl">
            <h3 className="text-sm font-bold tracking-wide uppercase text-zinc-400 mb-4 flex items-center justify-between">
              <span>⚡ Skills & Tech Stack</span>
              <span className="text-xs text-cyan-400 font-mono font-normal">({skills.length})</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((sk) => (
                <span key={sk} className="px-3 py-1.5 bg-zinc-950/80 border border-zinc-800 text-zinc-200 rounded-xl text-xs font-semibold flex items-center gap-2 group hover:border-cyan-500/40 transition-all">
                  <span>{sk}</span>
                  <div className="flex items-center gap-1 pl-1">
                    <button
                      type="button"
                      onClick={() => handleEditSkill(sk)}
                      className="text-zinc-500 hover:text-cyan-300 font-bold cursor-pointer text-[10px]"
                      title="Edit skill"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(sk)}
                      className="text-zinc-500 hover:text-red-400 font-bold cursor-pointer transition-colors text-[11px]"
                      title="Remove skill"
                    >
                      ×
                    </button>
                  </div>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};