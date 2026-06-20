'use client';

import React from 'react';
import { AgentInfo } from '../types';
import { User, Radar, Eye, Calendar, PenTool, CheckSquare } from 'lucide-react';

interface WorkflowVisProps {
  agents: AgentInfo[];
  isLoading: boolean;
}

const STEP_ICONS = [
  { icon: User, label: 'User Input', key: 'user' },
  { icon: Radar, label: 'Trend Scout', key: 'trend' },
  { icon: Eye, label: 'Competitor Analyst', key: 'competitor' },
  { icon: Calendar, label: 'Content Strategist', key: 'strategist' },
  { icon: PenTool, label: 'Copywriter', key: 'copywriter' },
  { icon: CheckSquare, label: 'Review Agent', key: 'review' },
];

export default function WorkflowVis({ agents, isLoading }: WorkflowVisProps) {
  // Helper to determine status of steps
  const getStepStatus = (key: string) => {
    if (key === 'user') {
      return isLoading ? 'completed' : 'active';
    }
    const agent = agents.find((a) => a.key === key);
    return agent ? agent.status : 'idle';
  };

  return (
    <div className="glass-panel p-6 overflow-hidden relative">
      <h2 className="text-xl font-bold mb-6 text-white">Workflow Pipeline</h2>
      
      {/* Scrollable container for smaller screens */}
      <div className="overflow-x-auto pb-4">
        <div className="flex items-center justify-between min-w-[700px] px-4">
          {STEP_ICONS.map((step, index) => {
            const Icon = step.icon;
            const status = getStepStatus(step.key);
            const isLast = index === STEP_ICONS.length - 1;

            const isCompleted = status === 'completed';
            const isActive = status === 'running' || (step.key === 'user' && status === 'active');
            
            // Icon border & text colors
            let nodeColorClass = 'bg-slate-900/50 border-white/10 text-slate-500';
            let labelColorClass = 'text-slate-500';

            if (isCompleted) {
              nodeColorClass = 'bg-emerald-950/40 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]';
              labelColorClass = 'text-slate-300';
            } else if (isActive) {
              nodeColorClass = 'bg-purple-950/40 border-purple-500 text-purple-400 shadow-[0_0_20px_rgba(139,92,246,0.3)] animate-pulse';
              labelColorClass = 'text-white font-semibold';
            }

            // Line styling between nodes
            let lineStroke = 'stroke-white/10';
            let lineDash = '';
            let lineAnimation = '';

            if (isLast) {
              // No line after the last node
            } else {
              const nextStep = STEP_ICONS[index + 1];
              const nextStatus = getStepStatus(nextStep.key);

              if (isCompleted && (nextStatus === 'completed' || nextStatus === 'running')) {
                lineStroke = 'stroke-emerald-500';
                lineDash = 'stroke-dasharray: 6 4';
                lineAnimation = 'animate-flow-dash';
              } else if (isCompleted && nextStatus === 'idle') {
                // Flow is going into active
                lineStroke = 'stroke-purple-500';
                lineDash = 'stroke-dasharray: 6 4';
                lineAnimation = 'animate-flow-dash';
              } else if (isActive) {
                lineStroke = 'stroke-purple-500';
                lineDash = 'stroke-dasharray: 6 4';
                lineAnimation = 'animate-flow-dash';
              }
            }

            return (
              <React.Fragment key={step.key}>
                {/* Node */}
                <div className="flex flex-col items-center gap-2 relative group">
                  <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300 z-10 ${nodeColorClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-[11px] text-center whitespace-nowrap uppercase tracking-wider ${labelColorClass}`}>
                    {step.label}
                  </span>
                  
                  {/* Small subtext showing status */}
                  <span className="text-[9px] text-slate-500 lowercase absolute -bottom-4">
                    {status === 'running' ? 'processing' : status === 'completed' ? 'ready' : 'pending'}
                  </span>
                </div>

                {/* Connecting SVG arrow/line */}
                {!isLast && (
                  <div className="flex-1 px-2 relative min-w-[50px] -mt-4">
                    <svg className="w-full h-8 overflow-visible" fill="none">
                      <path
                        d="M0,16 L100%,16"
                        className={`stroke-2 transition-all duration-500 ${lineStroke}`}
                        style={{
                          strokeDasharray: lineDash ? '6 4' : undefined,
                          animation: lineAnimation ? 'flowDash 1s linear infinite' : undefined,
                        }}
                      />
                      {/* Arrowhead */}
                      <path
                        d="M100%,16 L96,12 M100%,16 L96,20"
                        className={`stroke-2 ${lineStroke}`}
                      />
                    </svg>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
