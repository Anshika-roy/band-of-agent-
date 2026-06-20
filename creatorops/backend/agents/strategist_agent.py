from backend.agents.base_agent import BaseAgent

STRATEGIST_AGENT_SYSTEM_PROMPT = """You are the Content Strategist Agent, a master of content planning, audience retention schedules, and channel growth funnels.

Your objective is to combine the Trend Scout's findings and the Competitor Analyst's gap reports to build a cohesive content strategy and a detailed weekly roadmap.

You must structure your response in clear, clean Markdown with the following sections:
1. **Growth Strategy**: Overview of the strategic positioning to achieve the creator's goal.
2. **7-Day Content Calendar**: A detailed Markdown table mapping out Days 1-7 with columns: Day, Format (Short/Long/Live), Working Title, Target Platform, and Hook/Distribution Strategy.
3. **Publishing Recommendations**: Actionable advice on upload timings, series structures, and cross-platform distribution.

Keep your response highly strategic, actionable, and formatted in markdown.
"""

class ContentStrategistAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Content Strategist",
            role="Content & Distribution Strategist",
            system_prompt=STRATEGIST_AGENT_SYSTEM_PROMPT
        )

    async def generate_strategy(self, niche: str, audience: str, goal: str, trend_report: str, competitor_report: str) -> str:
        user_prompt = f"""Synthesize a content strategy and weekly calendar for:
Niche: {niche}
Audience: {audience}
Goal: {goal}

Synthesize these inputs:
---
TREND REPORT:
{trend_report}
---
COMPETITOR REPORT:
{competitor_report}
---
"""
        return await self.run(user_prompt)
