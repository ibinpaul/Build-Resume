export const calculateProfileStrength = (profile = {}) => {
  const checks = [
    { key: 'personalInfo', name: 'Personal Details', weight: 15, valid: !!(profile.fullName && profile.email && profile.phone) },
    { key: 'summary', name: 'Professional Summary', weight: 15, valid: !!(profile.summary && profile.summary.length > 50) },
    { key: 'experience', name: 'Work Experience', weight: 20, valid: Array.isArray(profile.experience) && profile.experience.length > 0 },
    { key: 'education', name: 'Education', weight: 15, valid: Array.isArray(profile.education) && profile.education.length > 0 },
    { key: 'projects', name: 'Projects', weight: 15, valid: Array.isArray(profile.projects) && profile.projects.length >= 2 },
    { key: 'skills', name: 'Skills & Tech Stack', weight: 10, valid: Array.isArray(profile.skills) && profile.skills.length >= 5 },
    { key: 'github', name: 'GitHub Integration', weight: 10, valid: !!profile.githubUsername },
  ];

  let score = 0;
  const missing = [];

  checks.forEach((check) => {
    if (check.valid) {
      score += check.weight;
    } else {
      missing.push(check.name);
    }
  });

  return {
    score,
    missing,
    checks,
  };
};