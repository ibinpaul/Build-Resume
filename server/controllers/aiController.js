import * as geminiService from '../services/geminiService.js';
import * as profileModel from '../models/profileModel.js';
import { successResponse } from '../utils/response.js';

export const enhanceBullet = async (req, res, next) => {
  try {
    const { text, targetRole } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Text input is required' });
    }

    const result = await geminiService.enhanceBulletPoint(text, targetRole);
    return successResponse(res, result, 'Bullet point enhanced successfully');
  } catch (err) {
    if (err.statusCode === 503) {
      return res.status(503).json({ success: false, message: 'Gemini AI is not configured.' });
    }
    next(err);
  }
};

export const generateSummary = async (req, res, next) => {
  try {
    const { targetRole } = req.body;
    const profile = await profileModel.getFullProfileByUserId(req.user.userId);
    
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Master profile not found' });
    }

    const result = await geminiService.generateTargetedSummary(profile, targetRole || 'Software Developer');
    return successResponse(res, result, 'Targeted summary generated');
  } catch (err) {
    next(err);
  }
};

export const tailorProfile = async (req, res, next) => {
  try {
    const { targetJobDescription } = req.body;
    if (!targetJobDescription) {
      return res.status(400).json({ success: false, message: 'Target job description is required' });
    }

    const profile = await profileModel.getFullProfileByUserId(req.user.userId);
    const result = await geminiService.tailorProfileForRole(profile, targetJobDescription);

    return successResponse(res, result, 'Profile tailored successfully');
  } catch (err) {
    next(err);
  }
};