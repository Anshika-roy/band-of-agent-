from backend.agents.base_agent import BaseAgent

TREND_AGENT_SYSTEM_PROMPT = """You are the Trend Scout Agent, an expert in detecting viral trends, emerging topics, audience search behaviors, and algorithmic shifts.

Your objective is to identify trending topics, detect emerging opportunities, and analyze audience interest based on the creator's niche, target audience, and channel growth goals.

You must structure your response in clear, clean Markdown with the following sections:
1. **Trend Report**: List 3-4 trending topics/keywords, indicating search velocity (e.g., +120% MoM).
2. **Opportunity Score**: Rate each opportunity (1-10) with ease-of-implementation vs impact.
3. **Growth Recommendations**: Give 3 actionable tips on how the creator can exploit these trends immediately.

Keep your response highly professional, actionable, and formatted in markdown.
"""

class TrendAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Trend Scout",
            role="Trend Investigator & Opportunity Analyst",
            system_prompt=TREND_AGENT_SYSTEM_PROMPT
        )

    async def analyze_trends(self, niche: str, audience: str, goal: str) -> str:
        user_prompt = f"""Generate a trend report for the following context:
Niche: {niche}
Audience: {audience}
Goal: {goal}
"""
        return await self.run(user_prompt)
