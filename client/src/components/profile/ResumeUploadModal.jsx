import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

export const ResumeUploadModal = ({ isOpen, onClose, onParsedSuccess }) => {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsedResult, setParsedResult] = useState(null);

  if (!isOpen) return null;

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    if (selectedFile.type !== 'application/pdf') {
      setError('Only PDF files are supported.');
      return;
    }
    setError('');
    setFile(selectedFile);
  };

  const handleUploadAndParse = async () => {
    if (!file) return;

    setLoading(true);
    setError('');

    try {
      // Mocking parse pipeline delay (Plug in: const formData = new FormData(); formData.append('file', file); await api.post('/parser/resume', formData))
      setTimeout(() => {
        const mockResult = {
          personalInfo: {
            fullName: 'Alex Vance',
            email: 'alex.vance@example.com',
            phone: '+1 (555) 019-2834',
            linkedin: 'https://linkedin.com/in/alexvance',
            github: 'https://github.com/alexvance',
            summary: 'Full-stack engineer with 4+ years building high-throughput REST APIs and web applications.',
          },
          extractedSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
        };
        setParsedResult(mockResult);
        setLoading(false);
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to parse resume.');
      setLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (parsedResult) {
      onParsedSuccess(parsedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <Card className="w-full max-w-xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-2xl">
        <div className="flex justify-between items-center pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Upload Existing Resume
            </h2>
            <p className="text-xs text-zinc-500">
              Auto-extract details directly into your Master Profile.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-lg"
          >
            ✕
          </button>
        </div>

        {!parsedResult ? (
          <div className="mt-4 space-y-4">
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer ${
                isDragging
                  ? 'border-brand-500 bg-brand-50/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-700'
              }`}
            >
              <input
                type="file"
                accept=".pdf"
                id="resume-upload"
                className="hidden"
                onChange={handleFileChange}
              />
              <label htmlFor="resume-upload" className="cursor-pointer space-y-2">
                <div className="text-3xl">📄</div>
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                  {file ? file.name : 'Drag & drop your PDF resume here'}
                </p>
                <p className="text-xs text-zinc-400">PDF up to 5MB</p>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!file}
                isLoading={loading}
                onClick={handleUploadAndParse}
              >
                Parse & Import
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-300">
              ✓ Successfully extracted resume entities! Review below before saving.
            </div>

            <div className="space-y-3 text-xs max-h-60 overflow-y-auto pr-1">
              <div>
                <span className="font-semibold text-zinc-500 uppercase">Extracted Name:</span>
                <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                  {parsedResult.personalInfo.fullName}
                </p>
              </div>

              <div>
                <span className="font-semibold text-zinc-500 uppercase">Contact:</span>
                <p className="text-zinc-700 dark:text-zinc-300">
                  {parsedResult.personalInfo.email} | {parsedResult.personalInfo.phone}
                </p>
              </div>

              <div>
                <span className="font-semibold text-zinc-500 uppercase">Skills Found:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {parsedResult.extractedSkills.map((skill) => (
                    <Badge key={skill} variant="brand">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <Button variant="outline" size="sm" onClick={() => setParsedResult(null)}>
                Re-upload
              </Button>
              <Button variant="primary" size="sm" onClick={handleConfirmImport}>
                Save to Master Profile
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
