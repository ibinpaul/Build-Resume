// Memory Store for development prior to PostgreSQL seed execution in Milestone 7
const masterProfilesDb = new Map();

const createEmptyProfile = (userId) => ({
  userId,
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    summary: '',
  },
  experience: [],
  education: [],
  projects: [],
  skills: [],
  certificates: [],
  updatedAt: new Date().toISOString(),
});

export const getProfileByUserId = async (userId) => {
  if (!masterProfilesDb.has(userId)) {
    masterProfilesDb.set(userId, createEmptyProfile(userId));
  }
  return masterProfilesDb.get(userId);
};

export const updatePersonalInfo = async (userId, data) => {
  const profile = await getProfileByUserId(userId);
  profile.personalInfo = { ...profile.personalInfo, ...data };
  profile.updatedAt = new Date().toISOString();
  masterProfilesDb.set(userId, profile);
  return profile.personalInfo;
};

export const addExperience = async (userId, expData) => {
  const profile = await getProfileByUserId(userId);
  const newExperience = { id: `exp_${Date.now()}`, ...expData };
  profile.experience.unshift(newExperience);
  profile.updatedAt = new Date().toISOString();
  masterProfilesDb.set(userId, profile);
  return newExperience;
};

export const addProject = async (userId, projectData) => {
  const profile = await getProfileByUserId(userId);
  const newProject = { id: `proj_${Date.now()}`, ...projectData };
  profile.projects.unshift(newProject);
  profile.updatedAt = new Date().toISOString();
  masterProfilesDb.set(userId, profile);
  return newProject;
};

export const updateSkills = async (userId, skillsArray) => {
  const profile = await getProfileByUserId(userId);
  profile.skills = skillsArray;
  profile.updatedAt = new Date().toISOString();
  masterProfilesDb.set(userId, profile);
  return profile.skills;
};