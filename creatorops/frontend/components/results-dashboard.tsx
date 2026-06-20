'use client';

import React, { useState } from 'react';
import { WorkflowResponse, AgentInfo } from '../types';
import { Clipboard, Check, FileText, Sparkles, AlertCircle } from 'lucide-react';

interface ResultsDashboardProps {
  results: WorkflowResponse;
  agents: AgentInfo[];
}

// Custom Markdown to HTML Converter
function SimpleMarkdown({ content }: { content: string }) {
  if (!content) return <p className="text-slate-500 italic">No output generated yet.</p>;

  // A simple rule-based parser that handles basic markdown structures
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  
  let currentList: React.ReactNode[] = [];
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];

  const flushList = (key: string) => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${key}`} className="list-disc pl-5 mb-4 space-y-1 text-slate-300">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  const flushTable = (key: string) => {
    if (inTable) {
      elements.push(
        <div key={`table-wrapper-${key}`} className="overflow-x-auto my-4 border border-white/10 rounded-lg">
          <table className="min-w-full divide-y divide-white/10 font-sans text-sm">
            <thead className="bg-white/[0.03]">
              <tr>
                {tableHeaders.map((h, i) => (
                  <th key={`th-${i}`} className="px-4 py-3 text-left font-semibold text-white uppercase tracking-wider text-xs border-r border-white/10 last:border-r-0">
                    {parseInlineMarkdown(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 bg-black/25">
              {tableRows.map((row, ri) => (
                <tr key={`tr-${ri}`} className="hover:bg-white/[0.01]">
                  {row.map((cell, ci) => (
                    <td key={`td-${ci}`} className="px-4 py-3 text-slate-300 border-r border-white/10 last:border-r-0">
                      {parseInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      inTable = false;
      tableHeaders = [];
      tableRows = [];
    }
  };

  const parseInlineMarkdown = (text: string): React.ReactNode => {
    // Basic bold **text** parsing
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className="font-bold text-white">{part.slice(2, -2)}</strong>;
      }
      // Simple code backticks
      const codeParts = part.split(/(`.*?`)/g);
      return codeParts.map((cp, cpi) => {
        if (cp.startsWith('`') && cp.endsWith('`')) {
          return <code key={`code-${cpi}`} className="bg-white/10 text-pink-400 px-1 py-0.5 rounded font-mono text-xs">{cp.slice(1, -1)}</code>;
        }
        return cp;
      });
    });
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    // Markdown Table parsing
    if (trimmed.startsWith('|')) {
      flushList(String(index));
      
      // Split cells
      const cells = line.split('|').map(c => c.trim()).filter((_, i, arr) => i > 0 && i < arr.length - 1);
      
      // Skip separator row (e.g., |:---|:---|)
      if (cells.every(c => c.startsWith(':') || c.startsWith('-') || c.endsWith('-'))) {
        return;
      }

      if (!inTable) {
        inTable = true;
        tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      return;
    } else {
      flushTable(String(index));
    }

    // Header 1
    if (trimmed.startsWith('# ')) {
      flushList(String(index));
      elements.push(
        <h1 key={index} className="text-xl md:text-2xl font-extrabold text-white mt-6 mb-3 border-b border-white/10 pb-2">
          {parseInlineMarkdown(trimmed.slice(2))}
        </h1>
      );
    }
    // Header 2
    else if (trimmed.startsWith('## ')) {
      flushList(String(index));
      elements.push(
        <h2 key={index} className="text-lg md:text-xl font-bold text-slate-200 mt-5 mb-2.5">
          {parseInlineMarkdown(trimmed.slice(3))}
        </h2>
      );
    }
    // Header 3
    else if (trimmed.startsWith('### ')) {
      flushList(String(index));
      elements.push(
        <h3 key={index} className="text-base md:text-lg font-semibold text-slate-300 mt-4 mb-2">
          {parseInlineMarkdown(trimmed.slice(4))}
        </h3>
      );
    }
    // Bullet list items
    else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      currentList.push(
        <li key={index} className="leading-relaxed">
          {parseInlineMarkdown(trimmed.slice(2))}
        </li>
      );
    }
    // Empty line
    else if (trimmed === '') {
      flushList(String(index));
      // Just spacer
    }
    // Regular paragraph
    else {
      flushList(String(index));
      elements.push(
        <p key={index} className="text-slate-300 leading-relaxed text-sm mb-3">
          {parseInlineMarkdown(line)}
        </p>
      );
    }
  });

  // Final flush in case file ends with table or list
  flushList('final');
  flushTable('final');

  return <div className="markdown-content">{elements}</div>;
}

export default function ResultsDashboard({ results, agents }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<keyof WorkflowResponse>('trend_report');
  const [copied, setCopied] = useState(false);

  const TABS_CONFIG: { key: keyof WorkflowResponse; label: string; agentKey: string }[] = [
    { key: 'trend_report', label: 'Trend Scout', agentKey: 'trend' },
    { key: 'competitor_report', label: 'Competitor Analyst', agentKey: 'competitor' },
    { key: 'strategy_report', label: 'Content Strategist', agentKey: 'strategist' },
    { key: 'copy_report', label: 'Copywriter Brief', agentKey: 'copywriter' },
    { key: 'review_report', label: 'Review & Quality', agentKey: 'review' },
  ];

  const handleCopy = async () => {
    const textToCopy = results[activeTab];
    if (!textToCopy) return;
    
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const currentAgent = agents.find(a => a.key === TABS_CONFIG.find(t => t.key === activeTab)?.agentKey);
  const currentContent = results[activeTab];

  return (
    <div className="glass-panel p-6 relative overflow-hidden">
      {/* Glow effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-purple-500/5 rounded-full blur-3xl -z-10" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            Campaign Insights & Deliverables
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Toggle between tabs to view detailed marketing strategies generated by the agents.
          </p>
        </div>

        {currentContent && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 self-start md:self-auto px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition-all"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Copied Report
              </>
            ) : (
              <>
                <Clipboard className="w-3.5 h-3.5" />
                Copy Markdown
              </>
            )}
          </button>
        )}
      </div>

      {/* Tab Selectors */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-black/30 border border-white/5 rounded-lg mb-6">
        {TABS_CONFIG.map((tab) => {
          const isSelected = activeTab === tab.key;
          const hasContent = !!results[tab.key];

          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 min-w-[140px] px-3 py-2.5 rounded-md text-xs font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
                isSelected
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]'
              } ${!hasContent ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={!hasContent}
            >
              {tab.label}
              {hasContent && (
                <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-400'}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panel */}
      <div className="p-4 rounded-lg bg-black/40 border border-white/5 min-h-[300px]">
        {currentAgent && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/5 pb-3 mb-4 gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-400" />
                {currentAgent.name} Outputs
              </h3>
              <p className="text-[10px] uppercase font-bold text-purple-400/80 tracking-wider mt-0.5">
                {currentAgent.role}
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-white/5 px-2.5 py-1 rounded border border-white/5 self-start sm:self-auto">
              <AlertCircle className="w-3.5 h-3.5 text-purple-400" />
              Markdown Parsed Layout
            </div>
          </div>
        )}

        {currentContent ? (
          <div className="max-h-[600px] overflow-y-auto pr-2">
            <SimpleMarkdown content={currentContent} />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <AlertCircle className="w-10 h-10 text-slate-600 mb-3" />
            <p className="text-sm font-medium">This report is waiting for previous agents to complete.</p>
            <p className="text-xs text-slate-600 mt-1">Configure parameters and hit "Generate Content Strategy".</p>
          </div>
        )}
      </div>
    </div>
  );
}
