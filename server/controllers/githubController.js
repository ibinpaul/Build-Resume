import { fetchGitHubData } from '../services/githubService.js';
import { successResponse } from '../utils/response.js';

export const syncGitHub = async (req, res, next) => {
  try {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ success: false, message: 'GitHub username is required.' });
    }

    const githubData = await fetchGitHubData(username);

    return successResponse(
      res,
      githubData,
      `Successfully synced GitHub profile for ${username}`
    );
  } catch (err) {
    next(err);
  }
};