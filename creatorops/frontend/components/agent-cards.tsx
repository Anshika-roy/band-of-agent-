'use client';

import React from 'react';
import { AgentInfo } from '../types';
import { Radar, Eye, Calendar, PenTool, CheckSquare, ShieldCheck, RefreshCw } from 'lucide-react';

interface AgentCardsProps {
  agents: AgentInfo[];
}

const ICON_MAP = {
  trend: Radar,
  competitor: Eye,
  strategist: Calendar,
  copywriter: PenTool,
  review: CheckSquare,
};

export default function AgentCards({ agents }: AgentCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {agents.map((agent) => {
        const Icon = ICON_MAP[agent.key] || ShieldCheck;
        const isActive = agent.status === 'running';
        const isCompleted = agent.status === 'completed';
        const isFailed = agent.status === 'failed';

        // Set up status-specific colors
        let statusText = 'Idle';
        let statusClass = 'bg-slate-500/10 text-slate-400 border-slate-500/20';
        
        if (isActive) {
          statusText = 'Analyzing...';
          statusClass = 'bg-purple-500/20 text-purple-300 border-purple-500/30 animate-pulse';
        } else if (isCompleted) {
          statusText = 'Completed';
          statusClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
        } else if (isFailed) {
          statusText = 'Failed';
          statusClass = 'bg-red-500/20 text-red-300 border-red-500/30';
        }

        return (
          <div
            key={agent.key}
            className={`glass-panel p-5 relative overflow-hidden transition-all duration-300 flex flex-col justify-between ${
              isActive 
                ? 'border-purple-500/40 shadow-[0_0_20px_rgba(139,92,246,0.15)] ring-1 ring-purple-500/30 animate-glow-pulse' 
                : 'hover:border-white/10'
            }`}
          >
            {/* Background decorative glow */}
            <div className={`absolute -right-6 -top-6 w-20 h-20 rounded-full blur-2xl -z-10 transition-colors duration-300 ${
              isActive 
                ? 'bg-purple-500/20' 
                : isCompleted 
                ? 'bg-emerald-500/10' 
                : 'bg-white/5'
            }`} />

            <div>
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-lg border transition-colors ${
                  isActive 
                    ? 'bg-purple-500/20 border-purple-500/30 text-purple-400' 
                    : isCompleted 
                    ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400' 
                    : 'bg-white/5 border-white/5 text-slate-400'
                }`}>
                  {isActive ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <span className={`text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full border ${statusClass}`}>
                  {statusText}
                </span>
              </div>

              {/* Title & Role */}
              <h3 className="text-sm font-bold text-white mb-0.5">{agent.name}</h3>
              <p className="text-[10px] font-medium text-purple-400/80 mb-3 uppercase tracking-wider">{agent.role}</p>
              
              {/* Description */}
              <p className="text-xs text-slate-400 leading-relaxed">{agent.description}</p>
            </div>

            {/* Bottom active indicators */}
            {isActive && (
              <div className="mt-4 flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                </span>
                <span className="text-[10px] font-semibold text-purple-300">Processing Node...</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
