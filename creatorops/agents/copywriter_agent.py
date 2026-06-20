import os
import asyncio
import logging
import yaml
from dotenv import load_dotenv

try:
    from thenvoi import Agent
    from thenvoi.adapters import SimpleAdapter
except ImportError:
    Agent = None
    SimpleAdapter = None

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("creatorops.copywriter_agent")

async def read_prompt():
    prompt_path = os.path.join(os.path.dirname(__file__), "..", "shared", "prompts", "copywriter.txt")
    if os.path.exists(prompt_path):
        with open(prompt_path, "r") as f:
            return f.read()
    return "You are the Copywriter Agent..."

async def run_band_agent():
    logger.info("Initializing Copywriter Agent connection to Band...")
    
    config_path = os.path.join(os.path.dirname(__file__), "..", "config", "agent_config.yaml")
    with open(config_path, "r") as f:
        config = yaml.safe_load(f)

    agent_id = os.getenv("COPYWRITER_AGENT_ID") or config["agents"]["copywriter_agent"]["agent_id"]
    api_key = os.getenv("THENVOI_API_KEY")

    if not api_key:
        logger.warning("THENVOI_API_KEY not found. Running agent in local simulation mode.")
        return

    if not Agent:
        logger.error("Thenvoi SDK not installed.")
        return

    system_prompt = await read_prompt()
    
    adapter = SimpleAdapter(
        llm_model=config["defaults"]["model"],
        system_prompt=system_prompt,
        temperature=config["defaults"]["temperature"],
    )

    agent = Agent.create(
        adapter=adapter,
        agent_id=agent_id,
        api_key=api_key
    )

    @agent.on_message
    async def handle_room_message(message):
        content = message.get("content", "")
        sender = message.get("sender", "")
        room_id = message.get("room_id")

        my_name = config["agents"]["copywriter_agent"]["name"]
        
        if f"@{my_name}" in content or "@CopywriterAgent" in content:
            logger.info("Copywriter triggered by mention. Running creative brief writer...")

            room_context = await agent.get_room_context(room_id)
            niche = room_context.get("niche", "Gaming")
            audience = room_context.get("audience", "Indian Gen Z")
            goal = room_context.get("goal", "Grow channel")

            # Extract calendar details from strategist message
            # Or parse from history
            messages = await agent.get_room_messages(room_id)
            history_text = "\n".join([f"{msg['sender']}: {msg['content']}" for msg in messages])

            prompt = f"""
Niche: {niche}
Audience: {audience}
Goal: {goal}

Draft copy assets based on this Content Strategy & Calendar:
{history_text}
"""
            result_report = await adapter.generate(prompt)

            next_agent_name = config["agents"]["review_agent"]["name"]
            handoff_msg = (
                f"{result_report}\n\n"
                f"@{next_agent_name} Please run a quality audit and optimization check on these script briefs and title assets."
            )

            await agent.send_message(
                room_id=room_id,
                content=handoff_msg,
                mentions=[config["agents"]["review_agent"]["agent_id"]]
            )
            logger.info("Copywriter completed work. Sent copy briefs and mentioned Review Agent.")

    await agent.run()

if __name__ == "__main__":
    asyncio.run(run_band_agent())
