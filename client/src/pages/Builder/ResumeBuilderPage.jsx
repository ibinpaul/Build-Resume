import React, { useState, useRef } from 'react';
import { Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../contexts/AuthContext';

export const ResumeBuilderPage = () => {
  const { user } = useAuth();
  const profileKey = `master_profile:${user.id || user.email}`;
  const resumeRef = useRef(null);

  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(profileKey);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error reading profile:', e);
    }
    return {
      fullName: user?.fullName || 'Your Name',
      email: user?.email || 'email@example.com',
      phone: '',
      githubUsername: user?.githubUsername || '',
      summary: '',
      targetRole: 'Full Stack Software Engineer',
      experiences: [],
      projects: [],
      skills: [],
      achievements: [],
      avatarUrl: '',
    };
  });

  const [targetRole, setTargetRole] = useState(profile?.targetRole || 'Full Stack Software Engineer');
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [primaryColor, setPrimaryColor] = useState('#0f172a');
  const [mobileView, setMobileView] = useState('edit');
  const [isExporting, setIsExporting] = useState(false);

  const handleRoleChange = (e) => {
    const val = e.target.value;
    setTargetRole(val);
    const updatedProfile = { ...profile, targetRole: val };
    setProfile(updatedProfile);
    localStorage.setItem(profileKey, JSON.stringify(updatedProfile));
  };

  const handleExportPdf = async () => {
    if (!resumeRef.current) return;
    setIsExporting(true);

    const fileName = `${(profile?.fullName || 'Resume').replace(/\s+/g, '_')}_${targetRole.replace(/\s+/g, '_')}.pdf`;

    const opt = {
      margin: 0,
      filename: fileName,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    try {
      await html2pdf().set(opt).from(resumeRef.current).save();
    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('Failed to generate PDF download.');
    } finally {
      setIsExporting(false);
    }
  };

  const renderResumeContent = () => {
    const experiences = profile?.experiences || [];
    const projects = profile?.projects || [];
    const skills = profile?.skills || [];
    const achievements = profile?.achievements || [];
    const github = profile?.githubUsername;

    switch (selectedTemplate) {
      // ---------------------------------------------------------
      // 1. Canva-Style Creative Sidebar (2 Columns)
      // ---------------------------------------------------------
      case 'creative_sidebar':
        return (
          <div className="font-sans flex h-full min-h-[297mm] -m-10">
            {/* Left Colored Sidebar */}
            <div className="w-[35%] p-6 text-white flex flex-col gap-6" style={{ backgroundColor: primaryColor }}>
              <div className="text-center pb-4 border-b border-white/20">
                {profile?.avatarUrl && (
                  <img src={profile.avatarUrl} alt="User" className="w-24 h-24 rounded-full object-cover border-4 border-white/20 mx-auto mb-3 shadow-lg" />
                )}
                <h1 className="text-2xl font-bold leading-tight">{profile?.fullName || user?.fullName || 'Your Name'}</h1>
                <p className="text-[11px] font-medium tracking-wider uppercase opacity-80 mt-1">{targetRole}</p>
              </div>

              <div className="text-[11px] space-y-2 opacity-90">
                <h3 className="font-bold uppercase tracking-widest border-b border-white/20 pb-1 mb-2">Contact</h3>
                {profile?.email && <div>✉ {profile.email}</div>}
                {profile?.phone && <div>📱 {profile.phone}</div>}
                {github && <div>⚡ github.com/{github}</div>}
              </div>

              {skills.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-widest border-b border-white/20 pb-1 mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <span key={s} className="px-2 py-1 bg-white/10 rounded text-[10px]">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {achievements.length > 0 && (
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-widest border-b border-white/20 pb-1 mb-3">Awards</h3>
                  <div className="space-y-2 text-[10px]">
                    {achievements.map((ach) => (
                      <div key={ach.id}>
                        <div className="font-bold">{ach.title}</div>
                        {ach.date && <div className="opacity-70">{ach.date}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Main Content Area */}
            <div className="w-[65%] p-8 bg-white text-zinc-800">
              {profile?.summary && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Profile</h3>
                  <p className="text-xs leading-relaxed text-zinc-700">{profile.summary}</p>
                </div>
              )}

              {experiences.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Experience</h3>
                  <div className="space-y-4">
                    {experiences.map((exp) => (
                      <div key={exp.id || exp.company}>
                        <div className="flex justify-between text-xs font-bold text-zinc-900">
                          <span style={{ color: primaryColor }}>{exp.role}</span>
                          <span className="text-zinc-400 text-[10px]">{exp.startDate}</span>
                        </div>
                        <div className="text-xs font-semibold text-zinc-600">{exp.company}</div>
                        <ul className="list-disc pl-4 text-xs text-zinc-700 mt-1.5 space-y-0.5">
                          {exp.highlights?.map((h, i) => <li key={i}>{h}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {github && projects.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-4">Projects</h3>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="text-xs">
                        <div className="flex justify-between font-bold">
                          <span className="text-zinc-900">{proj.name}</span>
                          <span className="text-zinc-400 font-normal">{proj.language}</span>
                        </div>
                        <p className="text-zinc-600 text-[11px] mt-0.5">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // 2. Executive Serif
      // ---------------------------------------------------------
      case 'executive_serif':
        return (
          <div className="font-serif text-zinc-900">
            <div className="text-center mb-6">
              {profile?.avatarUrl && (
                <img src={profile.avatarUrl} alt="User" className="w-16 h-16 rounded-full object-cover mx-auto mb-3" />
              )}
              <h1 className="text-3xl font-normal uppercase tracking-[0.2em]" style={{ color: primaryColor }}>
                {profile?.fullName || user?.fullName || 'Your Name'}
              </h1>
              <p className="text-xs tracking-widest text-zinc-500 uppercase mt-2">{targetRole}</p>
              <div className="flex justify-center gap-4 text-[10px] text-zinc-500 mt-2">
                {profile?.email && <span>{profile.email}</span>}
                {profile?.phone && <span>• {profile.phone}</span>}
                {github && <span>• github.com/{github}</span>}
              </div>
            </div>

            <hr className="border-zinc-300 mb-5" />

            {profile?.summary && (
              <div className="mb-5 text-center px-8">
                <p className="text-xs leading-relaxed text-zinc-700 italic">"{profile.summary}"</p>
              </div>
            )}

            {experiences.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-center mb-4" style={{ color: primaryColor }}>Professional Experience</h3>
                {experiences.map((exp) => (
                  <div key={exp.id || exp.company} className="mb-4">
                    <div className="flex justify-between text-xs font-bold border-b border-zinc-100 pb-1 mb-1.5">
                      <span>{exp.company} — <span className="font-normal italic">{exp.role}</span></span>
                      <span className="font-normal text-zinc-500">{exp.startDate}</span>
                    </div>
                    <ul className="list-disc pl-5 text-xs text-zinc-700 space-y-0.5">
                      {exp.highlights?.map((h, i) => <li key={i}>{h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {github && projects.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase tracking-widest text-center mb-4" style={{ color: primaryColor }}>Key Projects</h3>
                <div className="space-y-3">
                  {projects.map((proj) => (
                    <div key={proj.id} className="text-xs">
                      <div className="font-bold flex justify-between">
                        <span>{proj.name}</span>
                        <span className="text-zinc-500 italic font-normal">{proj.language}</span>
                      </div>
                      <p className="text-zinc-600">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              {achievements.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest border-b border-zinc-200 pb-1 mb-2" style={{ color: primaryColor }}>Honours</h3>
                  <div className="space-y-1 text-xs">
                    {achievements.map((ach) => (
                      <div key={ach.id} className="flex justify-between">
                        <span className="font-medium">{ach.title}</span>
                        {ach.date && <span className="text-zinc-500">{ach.date}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {skills.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest border-b border-zinc-200 pb-1 mb-2" style={{ color: primaryColor }}>Expertise</h3>
                  <p className="text-xs text-zinc-700 leading-relaxed">{skills.join(' • ')}</p>
                </div>
              )}
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // 3. Tech Bold
      // ---------------------------------------------------------
      case 'tech_bold':
        return (
          <div className="font-sans text-zinc-900 border-4 p-6" style={{ borderColor: primaryColor }}>
            <div className="flex justify-between items-end mb-6 pb-4 border-b-4" style={{ borderColor: primaryColor }}>
              <div>
                <h1 className="text-4xl font-black uppercase tracking-tighter" style={{ color: primaryColor }}>
                  {profile?.fullName || user?.fullName || 'Your Name'}
                </h1>
                <Badge variant="primary" className="mt-2 text-[10px] font-bold uppercase">{targetRole}</Badge>
              </div>
              {profile?.avatarUrl && (
                <img src={profile.avatarUrl} alt="User" className="w-20 h-20 object-cover border-4" style={{ borderColor: primaryColor }} />
              )}
            </div>

            <div className="flex gap-4 text-xs font-bold mb-6 flex-wrap">
              {profile?.email && <span className="bg-zinc-100 px-2 py-1">{profile.email}</span>}
              {profile?.phone && <span className="bg-zinc-100 px-2 py-1">{profile.phone}</span>}
              {github && <span className="bg-zinc-100 px-2 py-1">github: {github}</span>}
            </div>

            {experiences.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-black uppercase tracking-widest bg-zinc-900 text-white inline-block px-3 py-1 mb-3">Experience</h2>
                <div className="space-y-4">
                  {experiences.map((exp) => (
                    <div key={exp.id || exp.company} className="border-l-4 pl-3" style={{ borderColor: primaryColor }}>
                      <div className="flex justify-between font-bold text-xs uppercase">
                        <span>{exp.role} @ {exp.company}</span>
                        <span className="text-zinc-500">{exp.startDate}</span>
                      </div>
                      <ul className="list-disc pl-4 text-xs text-zinc-700 mt-2 space-y-1">
                        {exp.highlights?.map((h, i) => <li key={i}>{h}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6">
              {github && projects.length > 0 && (
                <div>
                  <h2 className="text-sm font-black uppercase tracking-widest bg-zinc-900 text-white inline-block px-3 py-1 mb-3">Projects</h2>
                  <div className="space-y-3">
                    {projects.map((proj) => (
                      <div key={proj.id} className="text-xs">
                        <div className="font-bold uppercase flex justify-between">
                          <span>{proj.name}</span>
                          <span style={{ color: primaryColor }}>[{proj.language}]</span>
                        </div>
                        <p className="text-zinc-600 mt-1">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                {skills.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-sm font-black uppercase tracking-widest bg-zinc-900 text-white inline-block px-3 py-1 mb-3">Tech Stack</h2>
                    <div className="flex flex-wrap gap-1">
                      {skills.map((s) => (
                        <span key={s} className="px-2 py-1 border-2 text-[10px] font-bold uppercase" style={{ borderColor: primaryColor, color: primaryColor }}>{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {achievements.length > 0 && (
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-widest bg-zinc-900 text-white inline-block px-3 py-1 mb-3">Awards</h2>
                    <ul className="text-xs font-bold space-y-1">
                      {achievements.map((ach) => (
                        <li key={ach.id} className="flex justify-between border-b pb-1">
                          <span>{ach.title}</span>
                          <span className="text-zinc-400">{ach.date}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      // ---------------------------------------------------------
      // 4. Professional Template
      // ---------------------------------------------------------
      case 'professional':
        return (
          <div className="font-serif">
            <div className="border-b-2 pb-4 mb-6 flex justify-between items-center" style={{ borderColor: primaryColor }}>
              <div>
                <h1 className="text-3xl font-bold uppercase tracking-wide" style={{ color: primaryColor }}>
                  {profile?.fullName || user?.fullName || 'Your Name'}
                </h1>
                <p className="text-xs font-semibold tracking-widest text-zinc-600 uppercase mt-1">
                  {targetRole}
                </p>
                <div className="flex flex-wrap gap-4 text-[11px] text-zinc-600 mt-2">
                  {profile?.email && <span>✉ {profile.email}</span>}
                  {profile?.phone && <span>📱 {profile.phone}</span>}
                  {github && <span>⚡ github.com/{github}</span>}
                </div>
              </div>
              {profile?.avatarUrl && (
                <img src={profile.avatarUrl} alt="User" className="w-16 h-16 rounded-full object-cover border border-zinc-300" />
              )}
            </div>

            {profile?.summary && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase border-b pb-1 mb-2 tracking-wider" style={{ color: primaryColor, borderColor: primaryColor }}>
                  Executive Summary
                </h3>
                <p className="text-xs leading-relaxed text-zinc-800 text-justify">{profile.summary}</p>
              </div>
            )}

            {experiences.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase border-b pb-1 mb-2 tracking-wider" style={{ color: primaryColor, borderColor: primaryColor }}>
                  Professional Experience
                </h3>
                {experiences.map((exp, i) => (
                  <div key={exp.id || i} className="mb-3">
                    <div className="flex justify-between text-xs font-bold text-zinc-900">
                      <span>{exp.role} | {exp.company}</span>
                      <span className="italic font-normal text-zinc-600">{exp.startDate}</span>
                    </div>
                    <ul className="list-disc pl-5 text-xs text-zinc-700 mt-1 space-y-1">
                      {exp.highlights?.map((h, idx) => <li key={idx}>{h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {github && projects.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase border-b pb-1 mb-2 tracking-wider" style={{ color: primaryColor, borderColor: primaryColor }}>
                  Key Projects
                </h3>
                {projects.map((proj) => (
                  <div key={proj.id || proj.name} className="mb-2 text-xs">
                    <div className="flex justify-between font-bold text-zinc-900">
                      <span>{proj.name}</span>
                      <span className="font-normal italic text-zinc-600">{proj.language}</span>
                    </div>
                    <p className="text-zinc-700 mt-0.5">{proj.description}</p>
                  </div>
                ))}
              </div>
            )}

            {achievements.length > 0 && (
              <div className="mb-5">
                <h3 className="text-xs font-bold uppercase border-b pb-1 mb-2 tracking-wider" style={{ color: primaryColor, borderColor: primaryColor }}>
                  Honours & Achievements
                </h3>
                {achievements.map((ach) => (
                  <div key={ach.id} className="text-xs flex justify-between mb-1">
                    <span className="font-semibold text-zinc-800">{ach.title}</span>
                    {ach.date && <span className="text-zinc-500">{ach.date}</span>}
                  </div>
                ))}
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase border-b pb-1 mb-2 tracking-wider" style={{ color: primaryColor, borderColor: primaryColor }}>
                  Technical Competencies
                </h3>
                <p className="text-xs text-zinc-800 leading-relaxed font-sans">{skills.join(' • ')}</p>
              </div>
            )}
          </div>
        );

      // ---------------------------------------------------------
      // 5. Minimal Template
      // ---------------------------------------------------------
      case 'minimal':
        return (
          <div className="font-sans text-zinc-800 space-y-5">
            <div className="flex items-start justify-between border-l-4 pl-4" style={{ borderColor: primaryColor }}>
              <div className="flex gap-4 items-center">
                {profile?.avatarUrl && (
                  <img src={profile.avatarUrl} alt="User" className="w-14 h-14 rounded-full object-cover border border-zinc-300" />
                )}
                <div>
                  <h1 className="text-3xl font-light text-zinc-900 tracking-tight">
                    {profile?.fullName || user?.fullName || 'Your Name'}
                  </h1>
                  <p className="text-xs font-medium text-zinc-500 tracking-wide mt-0.5">{targetRole}</p>
                </div>
              </div>
              <div className="text-right text-[10px] text-zinc-500 space-y-0.5">
                {profile?.email && <div>{profile.email}</div>}
                {profile?.phone && <div>{profile.phone}</div>}
                {github && <div>github.com/{github}</div>}
              </div>
            </div>

            {profile?.summary && (
              <div><p className="text-xs text-zinc-600 leading-relaxed italic">"{profile.summary}"</p></div>
            )}

            {experiences.length > 0 && (
              <div>
                <h2 className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mb-3">Experience</h2>
                {experiences.map((exp) => (
                  <div key={exp.id || exp.company} className="mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-zinc-900">{exp.role}</span>
                      <span className="text-zinc-400">{exp.startDate}</span>
                    </div>
                    <div className="text-xs text-zinc-500 font-medium">{exp.company}</div>
                    <ul className="mt-1 space-y-1 text-xs text-zinc-600">
                      {exp.highlights?.map((h, idx) => <li key={idx}>— {h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {github && projects.length > 0 && (
              <div>
                <h2 className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mb-3">Projects</h2>
                <div className="space-y-2">
                  {projects.map((proj) => (
                    <div key={proj.id} className="text-xs">
                      <div className="font-semibold text-zinc-900 flex justify-between">
                        <span>{proj.name}</span>
                        <span className="text-zinc-400 font-normal">{proj.language}</span>
                      </div>
                      <p className="text-zinc-600 text-[11px]">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {achievements.length > 0 && (
              <div>
                <h2 className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mb-2">Achievements</h2>
                <div className="space-y-1">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="text-xs flex justify-between text-zinc-700">
                      <span>{ach.title}</span>
                      {ach.date && <span className="text-zinc-400">{ach.date}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h2 className="text-[11px] font-bold tracking-widest text-zinc-400 uppercase mb-2">Skills</h2>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span key={s} className="px-2 py-0.5 bg-zinc-100 text-zinc-700 rounded text-[10px] font-medium">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      // ---------------------------------------------------------
      // 6. ATS Clean Template
      // ---------------------------------------------------------
      case 'ats_clean':
        return (
          <div className="font-mono text-zinc-900 text-xs leading-normal space-y-4">
            <div className="text-center border-b pb-3">
              <h1 className="text-2xl font-bold uppercase">{profile?.fullName || user?.fullName || 'Your Name'}</h1>
              <p className="mt-1">{targetRole}</p>
              <p className="text-[10px] text-zinc-600 mt-1">
                {profile?.email} | {profile?.phone} {github ? `| github.com/${github}` : ''}
              </p>
            </div>

            {profile?.summary && (
              <div>
                <h2 className="font-bold uppercase tracking-wider border-b border-zinc-400 mb-1">[ Summary ]</h2>
                <p className="text-justify">{profile.summary}</p>
              </div>
            )}

            {experiences.length > 0 && (
              <div>
                <h2 className="font-bold uppercase tracking-wider border-b border-zinc-400 mb-2">[ Experience ]</h2>
                {experiences.map((exp) => (
                  <div key={exp.id || exp.company} className="mb-2">
                    <div className="flex justify-between font-bold">
                      <span>{exp.company} - {exp.role}</span>
                      <span>{exp.startDate}</span>
                    </div>
                    <ul className="list-disc pl-4 mt-1 space-y-0.5">
                      {exp.highlights?.map((h, idx) => <li key={idx}>{h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {github && projects.length > 0 && (
              <div>
                <h2 className="font-bold uppercase tracking-wider border-b border-zinc-400 mb-2">[ Projects ]</h2>
                {projects.map((p) => (
                  <div key={p.id} className="mb-1.5">
                    <div className="flex justify-between font-bold">
                      <span>{p.name}</span>
                      <span>({p.language})</span>
                    </div>
                    <p>{p.description}</p>
                  </div>
                ))}
              </div>
            )}

            {achievements.length > 0 && (
              <div>
                <h2 className="font-bold uppercase tracking-wider border-b border-zinc-400 mb-1">[ Achievements ]</h2>
                {achievements.map((ach) => (
                  <div key={ach.id} className="flex justify-between">
                    <span>{ach.title}</span>
                    {ach.date && <span>{ach.date}</span>}
                  </div>
                ))}
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h2 className="font-bold uppercase tracking-wider border-b border-zinc-400 mb-1">[ Technical Skills ]</h2>
                <p>{skills.join(', ')}</p>
              </div>
            )}
          </div>
        );

      // ---------------------------------------------------------
      // 7. Modern Minimal (Default)
      // ---------------------------------------------------------
      case 'modern':
      default:
        return (
          <div className="font-sans">
            <div className="border-b-2 pb-4 mb-4 flex justify-between items-start" style={{ borderColor: primaryColor }}>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: primaryColor }}>
                  {profile?.fullName || user?.fullName || 'Your Name'}
                </h1>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 mt-1">{targetRole}</p>
                <div className="flex flex-wrap gap-3 text-[10px] text-zinc-600 mt-2">
                  {profile?.email && <span>✉ {profile.email}</span>}
                  {profile?.phone && <span>📱 {profile.phone}</span>}
                  {github && <span>⚡ github.com/{github}</span>}
                </div>
              </div>

              {profile?.avatarUrl && (
                <img src={profile.avatarUrl} alt="User Avatar" className="w-16 h-16 rounded-lg object-cover border border-zinc-200 shadow-sm" />
              )}
            </div>

            {profile?.summary && (
              <div className="mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: primaryColor }}>Professional Summary</h3>
                <p className="text-xs leading-relaxed text-zinc-700">{profile.summary}</p>
              </div>
            )}

            {experiences.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Work Experience</h3>
                {experiences.map((exp) => (
                  <div key={exp.id || exp.company} className="mb-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>{exp.role} — {exp.company}</span>
                      <span className="text-zinc-500">{exp.startDate}</span>
                    </div>
                    <ul className="list-disc pl-4 text-xs text-zinc-700 mt-1 space-y-0.5">
                      {exp.highlights?.map((h, idx) => <li key={idx}>{h}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            {github && projects.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Featured Projects</h3>
                <div className="space-y-2">
                  {projects.map((proj) => (
                    <div key={proj.id} className="text-xs">
                      <div className="flex justify-between font-bold text-zinc-800">
                        <span>{proj.name}</span>
                        <span className="text-zinc-500 font-normal">{proj.language}</span>
                      </div>
                      <p className="text-zinc-600 text-[11px] mt-0.5">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {achievements.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Honours & Achievements</h3>
                <div className="space-y-1">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="text-xs flex justify-between">
                      <span className="font-semibold text-zinc-800">{ach.title}</span>
                      {ach.date && <span className="text-zinc-500">{ach.date}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: primaryColor }}>Skills & Tech Stack</h3>
                <div className="flex flex-wrap gap-1">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="default">{skill}</Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  const templatesList = [
    { id: 'modern', label: 'Modern Minimal' },
    { id: 'creative_sidebar', label: 'Canva 2-Col' },
    { id: 'executive_serif', label: 'Executive Serif' },
    { id: 'tech_bold', label: 'Tech Bold' },
    { id: 'professional', label: 'Professional' },
    { id: 'minimal', label: 'Minimal' },
    { id: 'ats_clean', label: 'ATS Clean' },
  ];

  return (
    <section className="builder-workspace" data-mobile-view={mobileView}>
      <header className="builder-heading">
        <h1>Resume builder</h1>
        <div className="builder-switch" role="group" aria-label="Builder view">
          <button type="button" aria-pressed={mobileView === 'edit'} onClick={() => setMobileView('edit')}>Edit</button>
          <button type="button" aria-pressed={mobileView === 'preview'} onClick={() => setMobileView('preview')}>Preview</button>
        </div>
      </header>
      <div className="builder-controls">
        <section>
          <h2>Content</h2>
          <Input label="Target Job Role" value={targetRole} onChange={handleRoleChange} />
        </section>
        <section>
          <h2>Template</h2>
          <div className="builder-templates" role="group" aria-label="Resume template">
            {templatesList.map((template) => (
              <button key={template.id} type="button" aria-pressed={selectedTemplate === template.id}
                onClick={() => setSelectedTemplate(template.id)}>{template.label}</button>
            ))}
          </div>
        </section>
        <section>
          <h2>Accent color</h2>
          <div className="builder-swatches" role="group" aria-label="Accent color">
            {Object.entries({ Slate: '#0f172a', Blue: '#0284c7', Green: '#059669', Violet: '#7c3aed', Red: '#dc2626' }).map(([label, color]) => (
              <button key={color} type="button" aria-label={label} title={label} aria-pressed={primaryColor === color}
                onClick={() => setPrimaryColor(color)} style={{ backgroundColor: color }} />
            ))}
          </div>
        </section>
        <Button variant="primary" size="lg" className="builder-export" isLoading={isExporting} onClick={handleExportPdf}>
          <Download size={17} aria-hidden /> Download PDF
        </Button>
      </div>
      <div className="builder-preview">
        <div ref={resumeRef} className="w-full max-w-[210mm] min-h-[297mm] bg-white text-zinc-900 p-10 overflow-hidden">
          {renderResumeContent()}
        </div>
        <Button variant="primary" size="lg" className="builder-mobile-export" isLoading={isExporting} onClick={handleExportPdf}>
          <Download size={17} aria-hidden /> Download PDF
        </Button>
      </div>
    </section>
  );
};
