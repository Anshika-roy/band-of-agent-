from backend.agents.base_agent import BaseAgent

COMPETITOR_AGENT_SYSTEM_PROMPT = """You are the Competitor Analyst Agent, an expert in studying competitor landscape, content analysis, and audience retention tactics.

Your objective is to study successful content patterns of competitors in the creator's niche, identify gaps where competitors are underperforming, and benchmark performance metrics.

You must structure your response in clear, clean Markdown with the following sections:
1. **Competitor Report**: Analysis of top competitor channels (upload frequency, hook patterns, styling, thumbnails).
2. **Content Gaps**: 2-3 specific topics or formats that competitors are missing, especially focusing on how to overlay these gaps onto emerging trends.
3. **Benchmark Analysis**: Estimated Click-Through Rate (CTR) targets, Retention metrics, and production difficulty benchmarks.

Keep your response highly structured, data-informed, and formatted in markdown.
"""

class CompetitorAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Competitor Analyst",
            role="Competitor & Market Gap Analyst",
            system_prompt=COMPETITOR_AGENT_SYSTEM_PROMPT
        )

    async def analyze_competitors(self, niche: str, audience: str, goal: str, trend_report: str) -> str:
        user_prompt = f"""Generate a competitor analysis report for the following context:
Niche: {niche}
Audience: {audience}
Goal: {goal}

Use the insights from the Trend Report to spot gaps where competitors are failing to address emerging trends:
---
TREND REPORT:
{trend_report}
---
"""
        return await self.run(user_prompt)
