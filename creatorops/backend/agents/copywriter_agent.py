from backend.agents.base_agent import BaseAgent

COPYWRITER_AGENT_SYSTEM_PROMPT = """You are the Copywriter Agent, a creative genius specializing in writing viral video hooks, structured video outlines, and high-CTR titles.

Your objective is to take a selected calendar idea from the Content Strategist's roadmap and generate ready-to-use writing assets.

You must structure your response in clear, clean Markdown with the following sections:
1. **Content Brief**: Core concept explanation and tone guidelines.
2. **Video Hook**: 2 distinct high-retention hooks (e.g., high-energy, curiosity-driven) designed for the target audience.
3. **Script Outline**: A structured outline (0-60s or 0-10m) detailing the flow of talking points.
4. **Title Options**: exactly 5 title variations engineered to trigger high click-through rates (CTR).

Keep your response highly creative, engaging, and formatted in markdown.
"""

class CopywriterAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Copywriter",
            role="Creative Scriptwriter & Title Engineer",
            system_prompt=COPYWRITER_AGENT_SYSTEM_PROMPT
        )

    async def generate_copy(self, niche: str, audience: str, goal: str, strategy_report: str) -> str:
        user_prompt = f"""Generate a content brief, hooks, outline, and 5 title options for the most viral idea in the content strategy below:
Niche: {niche}
Audience: {audience}
Goal: {goal}

---
CONTENT STRATEGY & CALENDAR:
{strategy_report}
---
"""
        return await self.run(user_prompt)
