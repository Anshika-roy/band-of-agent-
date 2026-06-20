import os
import asyncio
import uuid
import logging
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from backend.services.featherless_service import generate_mock_response

# Load environment variables
load_dotenv()

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger("creatorops.backend.main")

app = FastAPI(
    title="CreatorOps Band-Native API",
    description="Band-Native Multi-Agent Marketing Operations Platform Backend",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory database of active sessions
sessions = {}

# Pydantic models
class CampaignLaunchRequest(BaseModel):
    niche: str = Field(..., example="Gaming")
    audience: str = Field(..., example="Indian Gen Z")
    goal: str = Field(..., example="Grow YouTube channel")

class CampaignLaunchResponse(BaseModel):
    session_id: str
    status: str
    niche: str
    audience: str
    goal: str

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "CreatorOps Band-Native Backend",
        "sdk_loaded": True
    }

@app.post("/api/campaigns/launch", response_model=CampaignLaunchResponse)
async def launch_campaign(request: CampaignLaunchRequest):
    """
    Launches a Campaign by initializing a Band chat room context.
    Returns a session_id that the frontend uses to connect to the SSE War Room.
    """
    if not request.niche or not request.audience or not request.goal:
        raise HTTPException(status_code=400, detail="Missing campaign parameters")

    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "niche": request.niche,
        "audience": request.audience,
        "goal": request.goal,
        "status": "active"
    }

    logger.info(f"Launched Band room session {session_id} for niche='{request.niche}'")

    return CampaignLaunchResponse(
        session_id=session_id,
        status="launched",
        niche=request.niche,
        audience=request.audience,
        goal=request.goal
    )

@app.get("/api/campaigns/stream")
async def stream_war_room(session_id: str = Query(..., description="Unique campaign session ID")):
    """
    SSE stream endpoint representing the simulated live Band room feed.
    Streams typing states, messages, mentions, and handoffs from the 5 agents.
    """
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Campaign session not found")

    campaign = sessions[session_id]
    niche = campaign["niche"]
    audience = campaign["audience"]
    goal = campaign["goal"]

    async def event_generator():
        # Step 0: User message launching the room
        user_launch_msg = (
            f"🚀 **Campaign Launched!**\\n\\n"
            f"**Workspace Scope:**\\n"
            f"• Niche: `{niche}`\\n"
            f"• Target Audience: `{audience}`\\n"
            f"• Growth Goal: `{goal}`\\n\\n"
            f"@Trend Scout Agent please scan the niche and compile the trend intelligence."
        )
        yield f"event: message\ndata: {{\"sender\": \"System (Host)\", \"role\": \"band-workspace\", \"content\": \"{user_launch_msg}\", \"agentKey\": \"system\"}}\n\n"
        await asyncio.sleep(2.0)

        # Sequence of agents to run
        agents_sequence = [
            {
                "key": "trend",
                "name": "Trend Scout Agent",
                "role": "Trend Investigator & Opportunity Analyst",
                "prompt_match": "you are the trend scout agent",
                "handoff_mention": "Competitor Analyst Agent",
                "handoff_text": "@Competitor Analyst Agent Please analyze the competitor landscape in this niche using the trends identified in this report."
            },
            {
                "key": "competitor",
                "name": "Competitor Analyst Agent",
                "role": "Competitor & Market Gap Analyst",
                "prompt_match": "you are the competitor analyst agent",
                "handoff_mention": "Content Strategist Agent",
                "handoff_text": "@Content Strategist Agent Please build a 7-day content strategy and publishing plan incorporating these competitor gap insights."
            },
            {
                "key": "strategist",
                "name": "Content Strategist Agent",
                "role": "Content & Distribution Strategist",
                "prompt_match": "you are the content strategist agent",
                "handoff_mention": "Copywriter Agent",
                "handoff_text": "@Copywriter Agent Please generate writing assets (brief, outline, hooks, and 5 title variations) for the most viral idea in this calendar."
            },
            {
                "key": "copywriter",
                "name": "Copywriter Agent",
                "role": "Creative Scriptwriter & Title Engineer",
                "prompt_match": "you are the copywriter agent",
                "handoff_mention": "Review Agent",
                "handoff_text": "@Review Agent Please run a quality audit and optimization check on these script briefs and title assets."
            },
            {
                "key": "review",
                "name": "Review Agent",
                "role": "Quality Assurance & Marketing Operations",
                "prompt_match": "you are the review agent",
                "handoff_mention": "channel",
                "handoff_text": "[FINAL_REPORT] Review completed. @channel CreatorOps Campaign Report generated and ready."
            }
        ]

        for idx, agent in enumerate(agents_sequence):
            # Send typing status
            yield f"event: typing\ndata: {{\"sender\": \"{agent['name']}\", \"role\": \"{agent['role']}\", \"agentKey\": \"{agent['key']}\"}}\n\n"
            
            # Simulate thinking latency (approx 4 seconds per agent)
            await asyncio.sleep(4.0)

            # Generate the specific report for this agent based on mock template
            report = generate_mock_response(agent["prompt_match"], f"Niche: {niche}\nAudience: {audience}\nGoal: {goal}")
            
            # Format report lines to JSON escape sequences for safe SSE transport
            escaped_report = report.replace("\n", "\\n").replace('"', '\\"')
            escaped_handoff = agent["handoff_text"].replace("\n", "\\n").replace('"', '\\"')

            full_content = f"{escaped_report}\\n\\n{escaped_handoff}"

            # Stream message completed
            yield f"event: message\ndata: {{\"sender\": \"{agent['name']}\", \"role\": \"{agent['role']}\", \"content\": \"{full_content}\", \"agentKey\": \"{agent['key']}\"}}\n\n"
            await asyncio.sleep(2.0)

        # Stream finished marker
        yield "event: done\ndata: {\"status\": \"completed\"}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host=host, port=port, reload=True)
