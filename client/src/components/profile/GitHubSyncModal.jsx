import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const GitHubSyncModal = ({ isOpen, onClose, onImportProjects }) => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fetchedRepos, setFetchedRepos] = useState([]);
  const [selectedRepoIds, setSelectedRepoIds] = useState([]);

  if (!isOpen) return null;

  const handleFetch = async (e) => {
    e.preventDefault();
    if (!username.trim()) return;

    setLoading(true);
    setError('');
    try {
      // Mocking API execution call (Plug in: await api.post('/github/sync', { username }))
      setTimeout(() => {
        const mockData = [
          {
            githubRepoId: 101,
            title: 'ecommerce-microservices',
            description: 'Scalable backend API with Node.js, Redis, and PostgreSQL',
            technologies: ['Node.js', 'PostgreSQL', 'Redis', 'Docker'],
            stars: 42,
            githubUrl: `https://github.com/${username}/ecommerce-microservices`,
          },
          {
            githubRepoId: 102,
            title: 'ai-resume-builder',
            description: 'Next.js application integrated with Gemini AI for instant resume tailoring',
            technologies: ['React', 'Next.js', 'Tailwind', 'Gemini AI'],
            stars: 18,
            githubUrl: `https://github.com/${username}/ai-resume-builder`,
          },
        ];
        setFetchedRepos(mockData);
        setSelectedRepoIds(mockData.map((r) => r.githubRepoId)); // Select all by default
        setLoading(false);
      }, 1200);
    } catch (err) {
      setError(err.message || 'Could not fetch GitHub user.');
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedRepoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImport = () => {
    const reposToImport = fetchedRepos.filter((r) => selectedRepoIds.includes(r.githubRepoId));
    onImportProjects(reposToImport);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <Card className="w-full max-w-2xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <div className="flex justify-between items-center pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Sync GitHub Repositories
            </h2>
            <p className="text-xs text-zinc-500">
              Extract projects, Tech Stacks, and repository stars into your Master Profile.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-lg"
          >
            ✕
          </button>
        </div>

        {fetchedRepos.length === 0 ? (
          <form onSubmit={handleFetch} className="mt-4 flex flex-col gap-4">
            {error && <p className="text-xs text-red-500">{error}</p>}
            <Input
              label="GitHub Username"
              placeholder="e.g. octocat"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" isLoading={loading}>
              Fetch Repositories
            </Button>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="max-h-80 overflow-y-auto space-y-3 pr-1">
              {fetchedRepos.map((repo) => (
                <div
                  key={repo.githubRepoId}
                  onClick={() => toggleSelect(repo.githubRepoId)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedRepoIds.includes(repo.githubRepoId)
                      ? 'border-brand-500 bg-brand-50/20 dark:bg-sky-950/20'
                      : 'border-zinc-200 dark:border-zinc-800 opacity-60'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      {repo.title}
                    </h4>
                    <span className="text-xs font-semibold text-amber-500">
                      ★ {repo.stars}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 my-1">{repo.description}</p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {repo.technologies.map((tech) => (
                      <Badge key={tech} variant="default">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <Button variant="outline" size="sm" onClick={() => setFetchedRepos([])}>
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={selectedRepoIds.length === 0}
                onClick={handleImport}
              >
                Import {selectedRepoIds.length} Selected Projects
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};