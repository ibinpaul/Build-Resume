import React, { useState } from 'react';
import { Button } from '../ui/Button';

export const AIEnhancerButton = ({ onEnhanced, currentText, targetRole = 'Software Engineer' }) => {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  const handleEnhance = async () => {
    if (!currentText || currentText.trim().length < 5) return;

    setLoading(true);
    try {
      // Mocking AI API Call (Plug in: await api.post('/ai/enhance-bullet', { text: currentText, targetRole }))
      setTimeout(() => {
        const mockResult = {
          enhancedBullet: 'Engineered a high-throughput microservice architecture using Node.js and PostgreSQL, reducing latency by 35% and supporting 50k+ daily users.',
          keyFocus: 'Performance & Scale',
        };
        setSuggestion(mockResult);
        setLoading(false);
      }, 1200);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleAccept = () => {
    if (suggestion) {
      onEnhanced(suggestion.enhancedBullet);
      setSuggestion(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          isLoading={loading}
          onClick={handleEnhance}
          className="text-brand-600 dark:text-sky-400 hover:bg-brand-50/50 dark:hover:bg-sky-950/30"
        >
          ✨ Enhance with Gemini AI
        </Button>
      </div>

      {suggestion && (
        <div className="p-3 bg-brand-50/40 dark:bg-sky-950/30 border border-brand-200 dark:border-sky-800 rounded-xl text-xs space-y-2">
          <div className="flex justify-between font-semibold text-brand-700 dark:text-sky-300">
            <span>AI Suggested Improvement:</span>
            <span className="text-[10px] uppercase bg-brand-100 dark:bg-sky-900 px-1.5 py-0.5 rounded">
              {suggestion.keyFocus}
            </span>
          </div>
          <p className="text-zinc-800 dark:text-zinc-200 italic">
            "{suggestion.enhancedBullet}"
          </p>
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={() => setSuggestion(null)}>
              Dismiss
            </Button>
            <Button variant="primary" size="sm" onClick={handleAccept}>
              Apply Suggestion
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};