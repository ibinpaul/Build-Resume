import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';
import { createUser, findUserByEmail, findUserById } from '../models/userModel.js';

const publicUser = ({ id, full_name, email }) => ({ id, fullName: full_name, email });

const generateToken = (user) => jwt.sign(
  { userId: user.id, email: user.email, fullName: user.fullName },
  getJwtSecret(),
  { algorithm: 'HS256', expiresIn: '7d' }
);

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = publicUser(await createUser({ fullName, email: email.toLowerCase(), passwordHash }));
    return res.status(201).json({
      success: true, message: 'User registered successfully', token: generateToken(user), user,
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Account with this email already exists' });
    }
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const record = await findUserByEmail(email.toLowerCase());
    if (!record || !(await bcrypt.compare(password, record.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = publicUser(record);
    return res.json({ success: true, message: 'Login successful', token: generateToken(user), user });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const record = await findUserById(req.user.userId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, user: publicUser(record) });
  } catch (err) {
    next(err);
  }
};
