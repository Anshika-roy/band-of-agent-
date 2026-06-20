import logging
from typing import Dict, Any
from backend.services.featherless_service import ask_llm
from backend.services.band_service import send_to_band

logger = logging.getLogger("creatorops.agent")

class BaseAgent:
    def __init__(self, name: str, role: str, system_prompt: str):
        self.name = name
        self.role = role
        self.system_prompt = system_prompt

    async def run(self, user_prompt: str) -> str:
        """
        Runs the agent logic by formulating a prompt, calling Featherless AI,
        and optionally publishing the output to the Band agent mesh.
        """
        logger.info(f"Running Agent: {self.name} ({self.role})")
        
        # Invoke the LLM
        response = await ask_llm(self.system_prompt, user_prompt)
        
        # Hackathon Optimization: Prepare for Band AI communication
        # When integrating Band AI, we can broadcast this agent's response to the mesh.
        await send_to_band(
            agent_name=self.name,
            payload={
                "role": self.role,
                "output": response
            }
        )
        
        return response
