import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ProfileEditDialog } from '../../components/profile/ProfileEditDialog';
import { SummaryRewriteDialog } from '../../components/profile/SummaryRewriteDialog';
import { ResumeUploadModal } from '../../components/profile/ResumeUploadModal';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowRight, Check, Circle, FileText, Plus, UserRound } from 'lucide-react';
import { Button } from '../../components/ui/Button';

export const DashboardPage = ({ view }) => {
  const { user } = useAuth();
  const profileKey = `master_profile:${user.id || user.email}`;

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(profileKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return {
      fullName: user?.fullName || 'Developer',
      email: user?.email || '',
      phone: '',
      summary: '',
      experiences: [],
      education: [],
      projects: [],
      skills: [],
      achievements: [],
      avatarUrl: '',
      githubUsername: user?.githubUsername || '',
    };
  });

  const [edit, setEdit] = useState(null);
  const [showUpload, setShowUpload] = useState(false);
  const [showRewrite, setShowRewrite] = useState(false);
  const [githubError, setGithubError] = useState('');
  const [isLoadingGithub, setIsLoadingGithub] = useState(false);

  const saveProfile = (updated) => {
    setProfile(updated);
    localStorage.setItem(profileKey, JSON.stringify(updated));
  };

  const importResume = ({ personalInfo, extractedSkills }) => {
    saveProfile({
      ...profile,
      fullName: personalInfo.fullName || profile.fullName,
      phone: personalInfo.phone || profile.phone,
      summary: personalInfo.summary || profile.summary,
      skills: [...new Set([...profile.skills, ...extractedSkills])],
    });
  };

  const showEditor = (title, fields, onSave) => setEdit({ title, fields, onSave });

  const handleEditPhone = () => showEditor('Edit phone number', [
    { name: 'phone', label: 'Phone number', value: profile.phone, type: 'tel' },
  ], ({ phone }) => saveProfile({ ...profile, phone: phone.trim() }));

  // 2. Connect or Change GitHub
  const handleConnectGithub = async (value) => {
    const username = value.trim();
    if (!username) return;

    setGithubError('');
    setIsLoadingGithub(true);
    try {
      const { data } = await api.post('/github/sync', { username: username.trim() });
      const githubProjects = data.repositories.map((repo) => ({
        id: repo.githubRepoId,
        name: repo.title,
        description: repo.description,
        url: repo.githubUrl,
        stars: repo.stars,
        language: repo.technologies[0] || '',
      }));

      saveProfile({ ...profile, githubUsername: username.trim(), projects: githubProjects });
    } catch (err) {
      const message = err.message || 'GitHub import failed.';
      setGithubError(message);
    } finally {
      setIsLoadingGithub(false);
    }
  };

  // 3. Remove / Disconnect GitHub Completely
  const handleClearProjects = () => {
    saveProfile({ ...profile, projects: [] });
  };

  const handleAddSkills = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const additions = new FormData(form).get('skill').split(',').map((skill) => skill.trim()).filter(Boolean);
    const existing = new Set(skills.map((skill) => skill.toLowerCase()));
    const addedSkills = additions.filter((skill) => {
      const key = skill.toLowerCase();
      if (existing.has(key)) return false;
      existing.add(key);
      return true;
    });
    if (addedSkills.length) saveProfile({ ...profile, skills: [...skills, ...addedSkills] });
    form.reset();
  };

  const handleEditSkill = (previous) => showEditor('Edit skill', [
    { name: 'skill', label: 'Skill', value: previous, required: true },
  ], ({ skill }) => {
    if (skill.trim()) saveProfile({
      ...profile,
      skills: [...new Set(profile.skills.map((item) => item === previous ? skill.trim() : item))],
    });
  });

  const handleDeleteSkill = (skill) => {
    saveProfile({ ...profile, skills: profile.skills.filter((item) => item !== skill) });
  };

  const editAchievement = (achievement) => showEditor(achievement ? 'Edit achievement' : 'Add achievement', [
    { name: 'title', label: 'Achievement', value: achievement?.title, required: true },
    { name: 'date', label: 'Date or year', value: achievement?.date },
  ], ({ title, date }) => {
    if (!title.trim()) return;
    const entry = { id: achievement?.id ?? Date.now(), title: title.trim(), date: date.trim() };
    saveProfile({
      ...profile,
      achievements: achievement
        ? profile.achievements.map((item) => item.id === achievement.id ? entry : item)
        : [...profile.achievements, entry],
    });
  });

  const handleDeleteAchievement = (id) => {
    saveProfile({ ...profile, achievements: profile.achievements.filter((item) => item.id !== id) });
  };

  const editExperience = (experience) => showEditor(experience ? 'Edit experience' : 'Add experience', [
    { name: 'company', label: 'Company or organization', value: experience?.company, required: true },
    { name: 'role', label: 'Job title', value: experience?.role, required: true },
    { name: 'startDate', label: 'Date range', value: experience?.startDate },
    { name: 'highlights', label: 'Highlights, one per line', value: experience?.highlights?.join('\n'), type: 'textarea' },
  ], ({ company, role, startDate, highlights }) => {
    if (!company.trim() || !role.trim()) return;
    const entry = {
      ...experience,
      id: experience?.id ?? Date.now(),
      company: company.trim(),
      role: role.trim(),
      startDate: startDate.trim(),
      highlights: highlights.split('\n').map((line) => line.trim()).filter(Boolean),
    };
    saveProfile({
      ...profile,
      experiences: experience
        ? profile.experiences.map((item) => item === experience ? entry : item)
        : [...profile.experiences, entry],
    });
  });

  const handleDeleteExperience = (id) => {
    saveProfile({ ...profile, experiences: profile.experiences.filter((item) => (item.id || item) !== id) });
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

  if (view === 'dashboard') {
    const checklist = [
      ['Contact details', 'Add a phone number for your resume.', Boolean(profile.phone)],
      ['Experience', 'Add roles and accomplishments.', experiences.length > 0],
      ['Skills', 'Add the skills you want to highlight.', skills.length > 0],
    ];
    return (
      <section className="workspace-page dashboard-overview">
        <div>
          <header className="page-header">
            <h1>Your workspace</h1>
            <Link className="solid-action" to="/builder">Build resume <ArrowRight size={17} aria-hidden /></Link>
          </header>
          <section className="workspace-panel checklist">
            <h2>Complete your profile</h2>
            {checklist.map(([title, description, complete]) => (
              <Link key={title} to={title === 'Skills' ? '/profile#profile-skills' : '/profile'}>
                {complete ? <Check size={20} aria-label="Complete" /> : <Circle size={20} aria-label="Incomplete" />}
                <span><strong>{title}</strong><small>{description}</small></span>
                <ArrowRight size={16} aria-hidden />
              </Link>
            ))}
          </section>
        </div>
        <section className="workspace-panel dashboard-resume">
          <h2><FileText size={18} aria-hidden /> Resume overview</h2>
          <div className="overview-document">
            <h3>{profile.fullName}</h3>
            <p>{profile.email}</p>
            {profile.summary && <p>{profile.summary}</p>}
            <dl>
              <div><dt>Experience</dt><dd>{experiences.length}</dd></div>
              <div><dt>Projects</dt><dd>{projects.length}</dd></div>
              <div><dt>Skills</dt><dd>{skills.length}</dd></div>
            </dl>
          </div>
        </section>
      </section>
    );
  }

  if (view === 'integrations') {
    return (
      <section className="workspace-page">
        <header className="page-header"><h1>Integrations</h1></header>
        <section className="workspace-panel integration-panel">
          <h2>GitHub</h2>
          <p>Import public repositories into your resume profile.</p>
          <form onSubmit={(event) => {
            event.preventDefault();
            handleConnectGithub(new FormData(event.currentTarget).get('username'));
          }}>
            <label htmlFor="github-username">GitHub username</label>
            <input id="github-username" name="username" required defaultValue={profile.githubUsername} />
            <Button type="submit" isLoading={isLoadingGithub}>{isLoadingGithub ? 'Importing…' : 'Sync GitHub'}</Button>
          </form>
          {githubError && <p role="alert">{githubError}</p>}
          {profile.githubUsername && (
            <div className="integration-status">
              <p role="status">Imported {projects.length} projects for @{profile.githubUsername}. <Link to="/profile">View profile</Link></p>
              <Button variant="outline" size="sm" onClick={() => saveProfile({ ...profile, githubUsername: '' })}>Disconnect GitHub</Button>
            </div>
          )}
        </section>
      </section>
    );
  }

  return (
    <section className="workspace-page profile-workspace">
      <header className="page-header profile-page-header">
        <div><h1>Master profile</h1><p>Manage the information you use across your resumes.</p></div>
        <Link className="solid-action" to="/builder">Build resume <ArrowRight size={16} aria-hidden /></Link>
      </header>

      <div className="profile-grid">
        <div className="profile-column">
          <section className="workspace-panel profile-section">
            <div className="profile-section-heading"><h2>Contact details</h2><Button variant="outline" size="sm" onClick={handleEditPhone}>Change phone</Button></div>
            <div className="profile-contact">
              {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : <UserRound size={30} aria-hidden />}
              <div><strong>{profile.fullName}</strong><p>{profile.email}</p><p>{profile.phone || 'No phone number added'}</p></div>
            </div>
            <Button variant="outline" size="sm" onClick={handleUploadPhoto}>{profile.avatarUrl ? 'Change photo' : 'Add photo'}</Button>
          </section>

          <section className="workspace-panel profile-section">
            <div className="profile-section-heading"><h2>Experience</h2><Button variant="outline" size="sm" icon={Plus} onClick={() => editExperience()}>Add experience</Button></div>
            {!experiences.length && <p>Add roles and accomplishments to reuse in your resumes.</p>}
            <ul className="profile-list">
              {experiences.map((entry, index) => (
                <li key={entry.id || index}>
                  <div><strong>{entry.role}</strong><p>{entry.company}{entry.startDate && ` · ${entry.startDate}`}</p>
                    {entry.highlights?.length > 0 && <ul className="profile-highlights">{entry.highlights.map((line, index) => <li key={index}>{line}</li>)}</ul>}
                  </div>
                  <div className="profile-actions">
                    <Button size="sm" variant="outline" onClick={() => editExperience(entry)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteExperience(entry.id || entry)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="workspace-panel profile-section">
            <div className="profile-section-heading"><h2>Projects</h2><Link className="action-button action-button--outline action-button--sm" to="/integrations">GitHub integration</Link></div>
            {!projects.length && <p>Import public repositories from GitHub to add projects.</p>}
            <ul className="profile-list">
              {projects.map((project) => (
                <li key={project.id}>
                  <div><strong>{project.name}</strong><p>{project.description}</p>{project.language && <p>{project.language}</p>}</div>
                  <Button size="sm" variant="ghost" aria-label={`Remove ${project.name}`} onClick={() => handleDeleteProject(project.id)}>Remove</Button>
                </li>
              ))}
            </ul>
            {projects.length > 0 && <Button size="sm" variant="outline" onClick={handleClearProjects}>Clear all projects</Button>}
          </section>
        </div>

        <div className="profile-column">
          <section className="workspace-panel profile-section" id="profile-skills">
            <h2>Skills</h2>
            <form className="skill-form" onSubmit={handleAddSkills}>
              <label htmlFor="new-skill">Add a skill</label>
              <input id="new-skill" name="skill" placeholder="e.g. TypeScript" required />
              <Button type="submit" icon={Plus}>Add</Button>
            </form>
            {skills.length === 0 && <p>Your skills will appear here.</p>}
            <ul className="profile-list skill-list" aria-label="Saved skills">
              {skills.map((skill) => (
                <li key={skill}>
                  <strong>{skill}</strong>
                  <div className="profile-actions">
                    <Button size="sm" variant="outline" aria-label={`Edit ${skill}`} onClick={() => handleEditSkill(skill)}>Edit</Button>
                    <Button size="sm" variant="ghost" aria-label={`Remove ${skill}`} onClick={() => handleDeleteSkill(skill)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="workspace-panel profile-section">
            <div className="profile-section-heading"><h2>Achievements</h2><Button variant="outline" size="sm" icon={Plus} onClick={() => editAchievement()}>Add achievement</Button></div>
            {!achievements.length && <p>Add awards and other accomplishments.</p>}
            <ul className="profile-list">
              {achievements.map((entry) => (
                <li key={entry.id}>
                  <div><strong>{entry.title}</strong>{entry.date && <p>{entry.date}</p>}</div>
                  <div className="profile-actions">
                    <Button size="sm" variant="outline" onClick={() => editAchievement(entry)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteAchievement(entry.id)}>Remove</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="workspace-panel profile-section">
            <h2>Summary</h2>
            {profile.summary && <p>{profile.summary}</p>}
            <div className="profile-actions">
              <Button variant="outline" onClick={() => setShowUpload(true)}>Import PDF</Button>
              <Button variant="outline" onClick={() => setShowRewrite(true)}>Rewrite with Gemini</Button>
            </div>
          </section>
        </div>
      </div>
      {edit && <ProfileEditDialog {...edit} onClose={() => setEdit(null)} />}
      {showRewrite && <SummaryRewriteDialog summary={profile.summary || ''} onApply={(summary) => saveProfile({ ...profile, summary })} onClose={() => setShowRewrite(false)} />}
      {showUpload && <ResumeUploadModal isOpen onClose={() => setShowUpload(false)} onParsedSuccess={importResume} />}
    </section>
  );
};
