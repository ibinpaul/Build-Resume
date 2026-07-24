import db from '../config/db.js';

export const createUser = async ({ fullName, email, passwordHash }) => {
  const text = `
    INSERT INTO users (full_name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, full_name, email, created_at;
  `;
  const values = [fullName, email, passwordHash];
  const { rows } = await db.query(text, values);
  return rows[0];
};

export const findUserByEmail = async (email) => {
  const text = `SELECT * FROM users WHERE email = $1;`;
  const { rows } = await db.query(text, [email]);
  return rows[0];
};

export const findUserById = async (id) => {
  const text = `SELECT id, full_name, email, github_username, avatar_url FROM users WHERE id = $1;`;
  const { rows } = await db.query(text, [id]);
  return rows[0];
};