import { fetchGitHubData } from '../utils/githubService.js';
import { successResponse } from '../utils/response.js';

export const syncGitHub = async (req, res, next) => {
  try {
    const { username } = req.body;
    if (typeof username !== 'string' || !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) {
      return res.status(400).json({ success: false, message: 'Enter a valid GitHub username.' });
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