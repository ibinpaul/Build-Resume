import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/env.js';

// In-Memory store for auth development before PostgreSQL integration in Milestone 7
const usersDb = [];

const generateToken = (user) => {
  return jwt.sign(
    { userId: user.id, email: user.email, fullName: user.fullName },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '7d' }
  );
};

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = usersDb.find((u) => u.email === email.toLowerCase());
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Account with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Recheck after the asynchronous password hash to avoid concurrent duplicate registration.
    if (usersDb.some((u) => u.email === email.toLowerCase())) {
      return res.status(409).json({ success: false, message: 'Account with this email already exists' });
    }
    const newUser = {
      id: randomUUID(),
      fullName,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    usersDb.push(newUser);

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = usersDb.find((u) => u.email === email.toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = usersDb.find((u) => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
};