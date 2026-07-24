import * as profileService from '../services/profileService.js';
import { successResponse } from '../utils/response.js';

export const getProfile = async (req, res, next) => {
  try {
    const profile = await profileService.getProfileByUserId(req.user.userId);
    return successResponse(res, profile, 'Master profile retrieved successfully');
  } catch (err) {
    next(err);
  }
};

export const updatePersonalDetails = async (req, res, next) => {
  try {
    const updatedDetails = await profileService.updatePersonalInfo(req.user.userId, req.body);
    return successResponse(res, updatedDetails, 'Personal information updated');
  } catch (err) {
    next(err);
  }
};

export const createExperience = async (req, res, next) => {
  try {
    const newExp = await profileService.addExperience(req.user.userId, req.body);
    return successResponse(res, newExp, 'Experience entry added', 201);
  } catch (err) {
    next(err);
  }
};

export const createProject = async (req, res, next) => {
  try {
    const newProj = await profileService.addProject(req.user.userId, req.body);
    return successResponse(res, newProj, 'Project entry added', 201);
  } catch (err) {
    next(err);
  }
};

export const setSkills = async (req, res, next) => {
  try {
    const skills = await profileService.updateSkills(req.user.userId, req.body.skills);
    return successResponse(res, skills, 'Skills updated successfully');
  } catch (err) {
    next(err);
  }
};