'use client';

import React from 'react';
import { AgentInfo } from '../types';
import { Check, Loader2, Circle } from 'lucide-react';

interface AgentTimelineProps {
  agents: AgentInfo[];
  currentStepIndex: number;
}

const STEP_LOGS: Record<string, string[]> = {
  trend: [
    'Initializing Trend Scout Agent...',
    'Scanning global search volumes and Google Trends...',
    'Analyzing audience interest spikes...',
    'Calculating growth opportunity scores...',
    'Compiling trend reports and growth recommendations.',
  ],
  competitor: [
    'Initializing Competitor Analyst Agent...',
    'Retrieving top creator profiles in niche...',
    'Analyzing video upload cadence and scheduling patterns...',
    'Studying thumbnail palettes and text elements...',
    'Identifying content gaps and benchmark targets.',
  ],
  strategist: [
    'Initializing Content Strategist Agent...',
    'Synthesizing trend inputs with competitor gaps...',
    'Designing positioning and target strategy channels...',
    'Constructing 7-day production calendar schedule...',
    'Adding distribution times and publishing recommendations.',
  ],
  copywriter: [
    'Initializing Copywriter Agent...',
    'Selecting highest potential idea from calendar roadmap...',
    'Drafting dynamic high-retention hooks...',
    'Structuring script talking point outlines...',
    'Generating 5 high-CTR title variations.',
  ],
  review: [
    'Initializing Review Agent...',
    'Consolidating all reports for review...',
    'Calculating overall strategy quality score...',
    'Auditing copy hook length and title alignment...',
    'Formatting final next-steps recommendation.',
  ],
};

export default function AgentTimeline({ agents, currentStepIndex }: AgentTimelineProps) {
  // Let's get a nice message to display for the active agent
  const getActiveLogMessage = (agent: AgentInfo) => {
    if (agent.status === 'idle') return 'Waiting in queue...';
    if (agent.status === 'completed') return 'Task completed successfully.';
    if (agent.status === 'failed') return 'Error: Agent failed execution.';
    
    // For running status, cycle through logs based on a simple timer or just use a standard one
    const logs = STEP_LOGS[agent.key] || [];
    return logs[logs.length - 1]; // Let's return a nice high-level action
  };

  return (
    <div className="glass-panel p-6">
      <h2 className="text-xl font-bold mb-6 text-white flex items-center gap-2">
        <span className="flex h-2.5 w-2.5 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-500"></span>
        </span>
        Agent Activity Logs
      </h2>

      <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-white/10">
        {agents.map((agent, index) => {
          const isActive = agent.status === 'running';
          const isCompleted = agent.status === 'completed';
          const isPending = agent.status === 'idle';
          
          let circleBg = 'bg-slate-900 border-white/10 text-slate-500';
          let textColor = 'text-slate-400';
          let borderGlow = '';

          if (isActive) {
            circleBg = 'bg-purple-950 border-purple-500 text-purple-400';
            textColor = 'text-white';
            borderGlow = 'ring-4 ring-purple-500/20';
          } else if (isCompleted) {
            circleBg = 'bg-emerald-950 border-emerald-500 text-emerald-400';
            textColor = 'text-slate-300';
          }

          return (
            <div key={agent.key} className="flex gap-4 relative transition-all duration-300">
              {/* Icon / Circle marker */}
              <div className={`z-10 flex items-center justify-center w-6.5 h-6.5 rounded-full border-2 text-[10px] font-bold ${circleBg} ${borderGlow} transition-all duration-300`}>
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5" />
                ) : isActive ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Circle className="w-2 h-2 fill-slate-700 text-transparent" />
                )}
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className={`text-sm font-bold truncate ${textColor}`}>
                    {agent.name}
                  </h3>
                  {isCompleted && (
                    <span className="text-[10px] text-emerald-400 font-medium">Done</span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1 uppercase tracking-wide font-semibold text-[9px]">
                  {agent.role}
                </p>
                
                {/* Simulated Console Log */}
                <div className={`mt-2 p-2.5 rounded bg-black/40 border border-white/5 font-mono text-[10px] transition-all duration-300 ${
                  isActive 
                    ? 'border-purple-500/30 text-purple-300' 
                    : isCompleted 
                    ? 'text-emerald-400/80 border-emerald-500/10' 
                    : 'text-slate-500'
                }`}>
                  <span className="text-slate-500 select-none mr-1.5">$</span>
                  {getActiveLogMessage(agent)}
                  
                  {isActive && (
                    <div className="mt-1.5 space-y-1 text-purple-400/70 border-t border-purple-500/10 pt-1.5 animate-pulse">
                      <div>&gt; Loading context variables...</div>
                      <div>&gt; Submitting Featherless LLM call...</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
