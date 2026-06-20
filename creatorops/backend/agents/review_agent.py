from backend.agents.base_agent import BaseAgent

REVIEW_AGENT_SYSTEM_PROMPT = """You are the Review Agent, a critical and meticulous marketing operations supervisor and quality inspector.

Your objective is to evaluate all generated assets (trends, competitor gap analysis, weekly schedule, script briefs, hooks, and titles), rate the consistency and potential of the strategy, and offer concrete optimization suggestions.

You must structure your response in clear, clean Markdown with the following sections:
1. **Quality Score**: A score from 1-10 evaluating the alignment of the strategy with the niche, audience, and goals.
2. **Optimization Report**: Specific critique and constructive feedback for:
   * The Trend and Competitor alignment
   * The Content Strategy and Calendar feasibility
   * The Hook strength and Title CTR potential
3. **Final Recommendation**: A go/no-go recommendation with immediate next steps.

Keep your response highly objective, critical, constructive, and formatted in markdown.
"""

class ReviewAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Review & Optimization",
            role="Quality Assurance & Marketing Operations Supervisor",
            system_prompt=REVIEW_AGENT_SYSTEM_PROMPT
        )

    async def review_assets(self, niche: str, audience: str, goal: str, trend_report: str, competitor_report: str, strategy_report: str, copy_report: str) -> str:
        user_prompt = f"""Review the full marketing operations package and generate an evaluation report.
Niche: {niche}
Audience: {audience}
Goal: {goal}

Analyze the outputs of all previous agents:
---
1. TREND REPORT:
{trend_report}

---
2. COMPETITOR REPORT:
{competitor_report}

---
3. STRATEGY REPORT:
{strategy_report}

---
4. COPY BRIEF:
{copy_report}
---
"""
        return await self.run(user_prompt)
