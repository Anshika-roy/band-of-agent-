'use client';

import React, { useState } from 'react';
import { CampaignInput } from '../types';
import { Sparkles, Gamepad2, Dumbbell, Code2 } from 'lucide-react';

interface InputFormProps {
  onSubmit: (input: CampaignInput) => void;
  isLoading: boolean;
}

const PRESETS = [
  { niche: 'Gaming', audience: 'Indian Gen Z', goal: 'Grow YouTube channel', icon: Gamepad2, label: 'Gaming (Gen Z)' },
  { niche: 'Software Development', audience: 'Junior Developers', goal: 'Sell SaaS boilerplates', icon: Code2, label: 'SaaS / Devs' },
  { niche: 'Health & Fitness', audience: 'Busy Parents', goal: 'Promote 1-on-1 coaching', icon: Dumbbell, label: 'Fitness (Parents)' },
];

export default function InputForm({ onSubmit, isLoading }: InputFormProps) {
  const [form, setForm] = useState<CampaignInput>({
    niche: '',
    audience: '',
    goal: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handlePresetClick = (preset: typeof PRESETS[0]) => {
    if (isLoading) return;
    setForm({
      niche: preset.niche,
      audience: preset.audience,
      goal: preset.goal,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.niche.trim() || !form.audience.trim() || !form.goal.trim()) {
      alert('Please fill out all fields.');
      return;
    }
    onSubmit(form);
  };

  const isFormValid = form.niche.trim() && form.audience.trim() && form.goal.trim();

  return (
    <div className="glass-panel p-6 md:p-8 relative overflow-hidden transition-all duration-300">
      {/* Decorative gradient corner */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -z-10" />
      
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
        <Sparkles className="w-5 h-5 text-purple-400" />
        Configure Your Campaign
      </h2>

      {/* Presets */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Quick-Start Presets
        </label>
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((preset) => {
            const Icon = preset.icon;
            return (
              <button
                key={preset.label}
                type="button"
                disabled={isLoading}
                onClick={() => handlePresetClick(preset)}
                className="flex flex-col items-center justify-center p-2.5 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-purple-500/30 text-slate-300 hover:text-white transition-all disabled:opacity-50 disabled:hover:bg-white/[0.02]"
              >
                <Icon className="w-4 h-4 mb-1.5 text-purple-400" />
                <span className="text-[10px] text-center font-medium truncate w-full">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="niche" className="block text-sm font-medium text-slate-300 mb-1.5">
            Content Niche / Topic
          </label>
          <input
            id="niche"
            type="text"
            name="niche"
            value={form.niche}
            onChange={handleChange}
            placeholder="e.g. Gaming, Tech Productivity, Finance"
            disabled={isLoading}
            className="glass-input w-full px-4 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="audience" className="block text-sm font-medium text-slate-300 mb-1.5">
            Target Audience
          </label>
          <input
            id="audience"
            type="text"
            name="audience"
            value={form.audience}
            onChange={handleChange}
            placeholder="e.g. Indian Gen Z, Tech Founders, Busy Moms"
            disabled={isLoading}
            className="glass-input w-full px-4 py-2.5 text-sm"
            required
          />
        </div>

        <div>
          <label htmlFor="goal" className="block text-sm font-medium text-slate-300 mb-1.5">
            Growth Goal
          </label>
          <input
            id="goal"
            type="text"
            name="goal"
            value={form.goal}
            onChange={handleChange}
            placeholder="e.g. Grow YouTube channel, Sell digital templates"
            disabled={isLoading}
            className="glass-input w-full px-4 py-2.5 text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !isFormValid}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
            isLoading 
              ? 'bg-purple-900/30 text-purple-300 border border-purple-800/30 cursor-not-allowed'
              : !isFormValid
              ? 'bg-slate-800/50 text-slate-500 border border-slate-700/30 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transform hover:-translate-y-0.5'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-purple-300 border-t-transparent rounded-full animate-spin" />
              Agents Collaborating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Content Strategy
            </>
          )}
        </button>
      </form>
    </div>
  );
}
