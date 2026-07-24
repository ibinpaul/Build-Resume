import db from '../config/db.js';

export const getFullProfileByUserId = async (userId) => {
  // 1. Fetch Core Profile & Personal Details
  const profileRes = await db.query(
    `SELECT * FROM master_profiles WHERE user_id = $1;`,
    [userId]
  );
  
  if (profileRes.rows.length === 0) return null;
  const profile = profileRes.rows[0];

  // 2. Fetch Aggregated Experiences, Projects, and Skills concurrently
  const [expRes, projRes, skillsRes] = await Promise.all([
    db.query(`SELECT * FROM experiences WHERE profile_id = $1 ORDER BY start_date DESC;`, [profile.id]),
    db.query(`SELECT * FROM projects WHERE profile_id = $1 ORDER BY created_at DESC;`, [profile.id]),
    db.query(`SELECT * FROM skills WHERE profile_id = $1;`, [profile.id]),
  ]);

  return {
    ...profile,
    experiences: expRes.rows,
    projects: projRes.rows,
    skills: skillsRes.rows,
  };
};

export const upsertMasterProfile = async (userId, data) => {
  const text = `
    INSERT INTO master_profiles (user_id, phone, location, website, linkedin, github, summary)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
      phone = EXCLUDED.phone,
      location = EXCLUDED.location,
      website = EXCLUDED.website,
      linkedin = EXCLUDED.linkedin,
      github = EXCLUDED.github,
      summary = EXCLUDED.summary,
      updated_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const values = [
    userId,
    data.phone || null,
    data.location || null,
    data.website || null,
    data.linkedin || null,
    data.github || null,
    data.summary || null,
  ];
  const { rows } = await db.query(text, values);
  return rows[0];
};