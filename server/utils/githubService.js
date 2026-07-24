import axios from 'axios';

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetches user profile metadata and top public repositories.
 */
export const fetchGitHubData = async (username) => {
  try {
    const headers = {
      Accept: 'application/vnd.github.v3+json',
      ...(process.env.GITHUB_TOKEN && { Authorization: `token ${process.env.GITHUB_TOKEN}` }),
    };

    // 1. Fetch User Info
    const userRes = await axios.get(`${GITHUB_API_BASE}/users/${username}`, { headers });
    const userData = userRes.data;

    // 2. Fetch Public Repositories (up to 100 per page, sorted by updated date)
    const reposRes = await axios.get(
      `${GITHUB_API_BASE}/users/${username}/repos?per_page=100&sort=updated`,
      { headers }
    );

    // 3. Filter & Process Repositories
    const processedRepos = reposRes.data
      .filter((repo) => !repo.fork && !repo.archived) // Exclude forks and archived code
      .sort((a, b) => b.stargazers_count - a.stargazers_count) // Rank by stars
      .slice(0, 10) // Take top 10 best projects
      .map((repo) => {
        // Collect languages & topics into a clean tech stack array
        const techStack = new Set();
        if (repo.language) techStack.add(repo.language);
        if (Array.isArray(repo.topics)) repo.topics.forEach((topic) => techStack.add(topic));

        return {
          githubRepoId: repo.id,
          title: repo.name,
          description: repo.description || 'Public GitHub repository.',
          technologies: Array.from(techStack),
          githubUrl: repo.html_url,
          liveUrl: repo.homepage || null,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          updatedAt: repo.updated_at,
          source: 'github',
        };
      });

    return {
      githubUser: {
        username: userData.login,
        name: userData.name,
        avatarUrl: userData.avatar_url,
        bio: userData.bio,
        publicRepos: userData.public_repos,
      },
      repositories: processedRepos,
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw { statusCode: 404, message: `GitHub user '${username}' not found.` };
    }
    throw { statusCode: 500, message: 'Failed to fetch GitHub data.' };
  }
};