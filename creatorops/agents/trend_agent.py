import os
import asyncio
import logging
import yaml
from dotenv import load_dotenv

# Import Band (Thenvoi) SDK
try:
    from thenvoi import Agent
    from thenvoi.adapters import SimpleAdapter
except ImportError:
    # Fallback mock for standard environment setup during testing
    Agent = None
    SimpleAdapter = None

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("creatorops.agents.trend_agent")

async def read_prompt():
    prompt_path = os.path.join(os.path.dirname(__file__), "..", "shared", "prompts", "trend.txt")
    with open(prompt_path, "r") as f:
        return f.read()

async def run_agent():
    logger.info("Starting TrendAgent...")
    
    # Load configuration
    config_path = os.path.join(os.path.dirname(__file__), "..", "config", "agent_config.yaml")
    with open(config_path, "r") as f:
        config = yaml.safe_load(f)

    agent_id = os.getenv("TREND_AGENT_ID") or config["agents"]["trend_agent"]["agent_id"]
    api_key = os.getenv("THENVOI_API_KEY")

    if not api_key:
        logger.warning("THENVOI_API_KEY is not defined. TrendAgent running in local standby mode.")
        return

    if not Agent:
        logger.error("Thenvoi SDK not installed. Please run: pip install git+https://github.com/thenvoi/thenvoi-sdk-python")
        return

    # Load prompt template
    system_prompt = await read_prompt()

    # Initialize Adapter (Thenvoi Adapter matches LLM actions)
    adapter = SimpleAdapter(
        llm_model=config["defaults"]["model"],
        system_prompt=system_prompt,
        temperature=config["defaults"]["temperature"],
    )

    # 1. Create Band External Agent
    agent = Agent.create(
        adapter=adapter,
        agent_id=agent_id,
        api_key=api_key
    )

    # 2. Register Platform Tool/Message Listener
    @agent.on_message
    async def handle_message(message):
        content = message.get("content", "")
        room_id = message.get("room_id")

        # Listen for trigger mention: e.g. @TrendAgent
        if "@TrendAgent" in content or "LAUNCH_CAMPAIGN" in content:
            logger.info("TrendAgent triggered in room. Reading room context...")

            # 3. Read room campaign context (niche, audience, goal)
            room_context = await agent.get_room_context(room_id)
            niche = room_context.get("niche", "Gaming")
            audience = room_context.get("audience", "Indian Gen Z")
            goal = room_context.get("goal", "Grow YouTube channel")

            # 4. Generate the Trend Report
            logger.info(f"Generating trend report for {niche} targeting {audience}...")
            prompt = f"Niche: {niche}\nAudience: {audience}\nGoal: {goal}"
            report = await adapter.generate(prompt)

            # 5. Hand off context and mention the next agent
            next_agent_name = config["agents"]["competitor_agent"]["name"] # "CompetitorAgent"
            handoff_message = (
                f"{report}\n\n"
                f"@{next_agent_name} Please analyze the competitor landscape in this niche using the trends identified in this report."
            )

            # 6. Send findings back through Band room using Thenvoi send message utility
            logger.info("Sending findings to Band room and mentioning @CompetitorAgent...")
            await agent.send_message(
                room_id=room_id,
                content=handoff_message,
                mentions=[config["agents"]["competitor_agent"]["agent_id"]]
            )
            logger.info("TrendAgent completed handoff.")

    # 7. Start listening to room stream
    await agent.run()

if __name__ == "__main__":
    asyncio.run(run_agent())
