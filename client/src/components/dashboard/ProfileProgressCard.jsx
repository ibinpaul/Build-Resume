import React from 'react';

export const ProfileProgressCard = ({
  onAddSkills,
  onAddAchievements,
  onAddExperience,
}) => {
  return (
    <div className="relative group overflow-hidden p-6 rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 text-zinc-100 shadow-2xl transition-all duration-300 hover:border-cyan-500/30">
      {/* Background Accent Glow */}
      <div className="absolute -right-12 -top-12 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl group-hover:bg-cyan-500/20 transition-all duration-500 pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]" />
            <h2 className="text-lg font-bold tracking-tight text-white">
              Quick Profile Actions
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Attach technical skills, work experience, key achievements, or personal photos to customize your Master Profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onAddSkills}
            className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 hover:border-amber-400 text-xs font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(245,158,11,0.15)] active:scale-95"
          >
            <span>⚡</span> + Add Skills & Stack
          </button>

          <button
            type="button"
            onClick={onAddAchievements}
            className="px-4 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400 text-xs font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(6,182,212,0.15)] active:scale-95"
          >
            <span>🏆</span> + Add Achievements
          </button>

          <button
            type="button"
            onClick={onAddExperience}
            className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400 text-xs font-semibold transition-all duration-200 flex items-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.15)] active:scale-95"
          >
            <span>💼</span> + Add Experience
          </button>
        </div>
      </div>
    </div>
  );
};