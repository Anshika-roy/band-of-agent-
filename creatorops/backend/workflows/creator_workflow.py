import logging
from typing import Dict, Any

from backend.agents.trend_agent import TrendAgent
from backend.agents.competitor_agent import CompetitorAgent
from backend.agents.strategist_agent import ContentStrategistAgent
from backend.agents.copywriter_agent import CopywriterAgent
from backend.agents.review_agent import ReviewAgent

logger = logging.getLogger("creatorops.workflow")

class CreatorWorkflow:
    def __init__(self):
        self.trend_agent = TrendAgent()
        self.competitor_agent = CompetitorAgent()
        self.strategist_agent = ContentStrategistAgent()
        self.copywriter_agent = CopywriterAgent()
        self.review_agent = ReviewAgent()

    async def execute(self, niche: str, audience: str, goal: str) -> Dict[str, str]:
        """
        Executes the agent workflow in sequence:
        Trend Scout -> Competitor Analyst -> Content Strategist -> Copywriter -> Review Agent
        """
        logger.info(f"Starting CreatorOps multi-agent workflow for Niche: {niche}, Audience: {audience}, Goal: {goal}")

        # 1. Trend Scout Agent
        trend_output = await self.trend_agent.analyze_trends(
            niche=niche, 
            audience=audience, 
            goal=goal
        )

        # 2. Competitor Analyst Agent
        competitor_output = await self.competitor_agent.analyze_competitors(
            niche=niche,
            audience=audience,
            goal=goal,
            trend_report=trend_output
        )

        # 3. Content Strategist Agent
        strategy_output = await self.strategist_agent.generate_strategy(
            niche=niche,
            audience=audience,
            goal=goal,
            trend_report=trend_output,
            competitor_report=competitor_output
        )

        # 4. Copywriter Agent
        copy_output = await self.copywriter_agent.generate_copy(
            niche=niche,
            audience=audience,
            goal=goal,
            strategy_report=strategy_output
        )

        # 5. Review Agent
        review_output = await self.review_agent.review_assets(
            niche=niche,
            audience=audience,
            goal=goal,
            trend_report=trend_output,
            competitor_report=competitor_output,
            strategy_report=strategy_output,
            copy_report=copy_output
        )

        logger.info("CreatorOps multi-agent workflow execution completed successfully.")

        return {
            "trend_report": trend_output,
            "competitor_report": competitor_output,
            "strategy_report": strategy_output,
            "copy_report": copy_output,
            "review_report": review_output
        }
