export interface CampaignInput {
  niche: string;
  audience: string;
  goal: string;
}

export type AgentKey = 'trend' | 'competitor' | 'strategist' | 'copywriter' | 'review';

export type AgentStatus = 'idle' | 'running' | 'completed' | 'failed';

export interface AgentInfo {
  key: AgentKey;
  name: string;
  role: string;
  description: string;
  status: AgentStatus;
  output?: string;
}

export interface WorkflowResponse {
  trend_report: string;
  competitor_report: string;
  strategy_report: string;
  copy_report: string;
  review_report: string;
}
