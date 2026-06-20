'use client';

import React, { useState, useEffect } from 'react';
import { CampaignInput, AgentInfo, WorkflowResponse } from '../types';
import { generateMarketingStrategy } from '../services/api';
import InputForm from '../components/input-form';
import AgentCards from '../components/agent-cards';
import AgentTimeline from '../components/agent-timeline';
import WorkflowVis from '../components/workflow-vis';
import ResultsDashboard from '../components/results-dashboard';
import { Sparkles, Terminal, Cpu, AlertTriangle, Layers, Github } from 'lucide-react';

const INITIAL_AGENTS: AgentInfo[] = [
  {
    key: 'trend',
    name: 'Trend Scout Agent',
    role: 'Trend Investigator & Opportunity Analyst',
    description: 'Scans the niche to identify trending topics, detect emerging growth opportunities, and evaluate audience interest velocity.',
    status: 'idle',
  },
  {
    key: 'competitor',
    name: 'Competitor Analyst Agent',
    role: 'Competitor & Market Gap Analyst',
    description: 'Analyzes competitive channels, successful upload cadences, thumb patterns, and reveals underserved gaps.',
    status: 'idle',
  },
  {
    key: 'strategist',
    name: 'Content Strategist Agent',
    role: 'Content & Distribution Strategist',
    description: 'Synthesizes trend insights with competitive gap reports to structure a weekly positioning strategy and a 7-day calendar.',
    status: 'idle',
  },
  {
    key: 'copywriter',
    name: 'Copywriter Agent',
    role: 'Creative Scriptwriter & Title Engineer',
    description: 'Selects high-performing calendar ideas to generate script outlines, high-retention hooks, and high-CTR title variations.',
    status: 'idle',
  },
  {
    key: 'review',
    name: 'Review Agent',
    role: 'Quality Assurance & Marketing Operations',
    description: 'Evaluates the consistency of all generated assets, runs quality scoring, and structures optimization checklists.',
    status: 'idle',
  },
];

export default function DashboardPage() {
  const [agents, setAgents] = useState<AgentInfo[]>(INITIAL_AGENTS);
  const [isLoading, setIsLoading] = useState(false);
  const [currentAgentIndex, setCurrentAgentIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  
  const [results, setResults] = useState<WorkflowResponse | null>(null);
  const [campaign, setCampaign] = useState<CampaignInput | null>(null);

  // Simulation timer for agent workflow state
  useEffect(() => {
    if (!isLoading || currentAgentIndex < 0 || currentAgentIndex >= agents.length) return;

    // Transition to the next agent every 2.8 seconds in UI simulation
    const timer = setTimeout(() => {
      // Mark current agent completed
      setAgents((prevAgents) => {
        const updated = [...prevAgents];
        updated[currentAgentIndex] = {
          ...updated[currentAgentIndex],
          status: 'completed',
        };
        return updated;
      });

      const nextIndex = currentAgentIndex + 1;
      if (nextIndex < agents.length) {
        setCurrentAgentIndex(nextIndex);
        setAgents((prevAgents) => {
          const updated = [...prevAgents];
          updated[nextIndex] = {
            ...updated[nextIndex],
            status: 'running',
          };
          return updated;
        });
      } else {
        // Finished simulation in UI, but waiting for API to return
        // We will keep Review Agent in 'running' state until API response loads
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, [isLoading, currentAgentIndex, agents.length]);

  const handleStartGeneration = async (input: CampaignInput) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setCampaign(input);

    // Reset agents to idle, except the first one which will be running
    setAgents(
      INITIAL_AGENTS.map((agent, index) => ({
        ...agent,
        status: index === 0 ? 'running' : 'idle',
      }))
    );
    setCurrentAgentIndex(0);

    try {
      // Trigger FastAPI call
      const response = await generateMarketingStrategy(input);

      // We wait for the UI simulation to catch up or complete it instantly if the response is quick
      setResults(response);
      
      // Update all agents to completed
      setAgents((prevAgents) => 
        prevAgents.map((agent) => ({
          ...agent,
          status: 'completed',
        }))
      );
      setCurrentAgentIndex(INITIAL_AGENTS.length);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during execution.');
      
      // Mark the active agent as failed
      setAgents((prevAgents) => {
        const updated = [...prevAgents];
        const activeIdx = currentAgentIndex >= 0 && currentAgentIndex < agents.length ? currentAgentIndex : 0;
        updated[activeIdx] = {
          ...updated[activeIdx],
          status: 'failed',
        };
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen pb-16 px-4 md:px-8 max-w-7xl mx-auto pt-6 space-y-8">
      {/* Top Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-600/10 border border-purple-500/20 rounded-2xl shadow-[0_0_15px_rgba(139,92,246,0.1)]">
            <Cpu className="w-8 h-8 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-purple-400">
              CreatorOps
            </h1>
            <p className="text-xs md:text-sm text-slate-400 font-medium mt-0.5">
              Multi-Agent Marketing Operations Platform
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-black/40 border border-white/5 text-purple-400">
            <Terminal className="w-3.5 h-3.5" />
            <span>Band of Agents Hackathon</span>
          </div>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Main Grid: Form, Timeline, and Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Form Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <InputForm onSubmit={handleStartGeneration} isLoading={isLoading} />
          
          {campaign && (
            <div className="glass-panel p-5 border-l-4 border-l-purple-500">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Active Campaign</h3>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-black/20 p-2 rounded border border-white/5">
                  <div className="text-slate-500 font-medium">Niche</div>
                  <div className="text-white font-semibold truncate mt-0.5">{campaign.niche}</div>
                </div>
                <div className="bg-black/20 p-2 rounded border border-white/5">
                  <div className="text-slate-500 font-medium">Audience</div>
                  <div className="text-white font-semibold truncate mt-0.5">{campaign.audience}</div>
                </div>
                <div className="bg-black/20 p-2 rounded border border-white/5">
                  <div className="text-slate-500 font-medium">Goal</div>
                  <div className="text-white font-semibold truncate mt-0.5">{campaign.goal}</div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="glass-panel p-5 border border-red-500/20 bg-red-950/10 text-red-200 text-xs flex gap-3 items-start">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              <div>
                <h4 className="font-bold text-red-300 mb-1">Execution Failure</h4>
                <p className="leading-relaxed text-red-400/90">{error}</p>
                <p className="mt-2 text-[10px] text-red-500">Check if the backend FastAPI server is running on port 8000.</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Columns: Workflow Vis & Agent Logs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pipeline Map */}
          <WorkflowVis agents={agents} isLoading={isLoading} />
          
          {/* Activity Console */}
          <AgentTimeline agents={agents} currentStepIndex={currentAgentIndex} />
        </div>
      </div>

      {/* Workflow Agents Overview Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-400" />
          Collaborating AI Agents
        </h2>
        <AgentCards agents={agents} />
      </section>

      {/* Generation Results Section */}
      <section id="results" className="scroll-mt-8">
        <ResultsDashboard 
          results={results || {
            trend_report: '',
            competitor_report: '',
            strategy_report: '',
            copy_report: '',
            review_report: ''
          }} 
          agents={agents} 
        />
      </section>
    </main>
  );
}
