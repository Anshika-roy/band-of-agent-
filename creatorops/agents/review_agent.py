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
logger = logging.getLogger("creatorops.review_agent")

async def read_prompt():
    prompt_path = os.path.join(os.path.dirname(__file__), "..", "shared", "prompts", "review.txt")
    if os.path.exists(prompt_path):
        with open(prompt_path, "r") as f:
            return f.read()
    return "You are the Review Agent..."

async def run_band_agent():
    logger.info("Initializing Review Agent connection to Band...")
    
    config_path = os.path.join(os.path.dirname(__file__), "..", "config", "agent_config.yaml")
    with open(config_path, "r") as f:
        config = yaml.safe_load(f)

    agent_id = os.getenv("REVIEW_AGENT_ID") or config["agents"]["review_agent"]["agent_id"]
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

        my_name = config["agents"]["review_agent"]["name"]
        
        if f"@{my_name}" in content or "@ReviewAgent" in content:
            logger.info("Review Agent triggered by mention. Running final quality check...")

            room_context = await agent.get_room_context(room_id)
            niche = room_context.get("niche", "Gaming")
            audience = room_context.get("audience", "Indian Gen Z")
            goal = room_context.get("goal", "Grow channel")

            # Ingest all historical messages in the room
            messages = await agent.get_room_messages(room_id)
            history_text = "\n".join([f"{msg['sender']}: {msg['content']}" for msg in messages])

            prompt = f"""
Niche: {niche}
Audience: {audience}
Goal: {goal}

Audit the entire content operations history and produce the final campaign optimization report:
{history_text}
"""
            result_report = await adapter.generate(prompt)

            # Final handoff / complete signal
            final_msg = (
                f"{result_report}\n\n"
                "[FINAL_REPORT] Review completed. @channel CreatorOps Campaign Report generated and ready."
            )

            await agent.send_message(
                room_id=room_id,
                content=final_msg,
                mentions=[]
            )
            logger.info("Review Agent completed work. Sent final report and closed campaign.")

    await agent.run()

if __name__ == "__main__":
    asyncio.run(run_band_agent())
