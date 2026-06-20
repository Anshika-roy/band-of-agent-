import os
import logging
import httpx
from dotenv import load_dotenv

# Load env variables
load_dotenv()

logger = logging.getLogger("creatorops.featherless")
logging.basicConfig(level=logging.INFO)

FEATHERLESS_API_KEY = os.getenv("FEATHERLESS_API_KEY")
FEATHERLESS_MODEL = os.getenv("FEATHERLESS_MODEL", "meta-llama/Meta-Llama-3.1-8B-Instruct")
BASE_URL = "https://api.featherless.ai/v1"

# Check if running in mock/demo mode
IS_MOCK_MODE = (
    not FEATHERLESS_API_KEY 
    or FEATHERLESS_API_KEY.startswith("mock_") 
    or FEATHERLESS_API_KEY.startswith("your_")
)

async def ask_llm(system_prompt: str, user_prompt: str) -> str:
    """
    Sends a completion request to Featherless AI.
    If no API key is provided, returns a realistic mock response for demo purposes.
    """
    if IS_MOCK_MODE:
        logger.info(f"Running in MOCK mode. System Prompt Context length: {len(system_prompt)}")
        return generate_mock_response(system_prompt, user_prompt)

    headers = {
        "Authorization": f"Bearer {FEATHERLESS_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": FEATHERLESS_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 2048
    }

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(f"{BASE_URL}/chat/completions", json=payload, headers=headers)
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]
    except Exception as e:
        logger.error(f"Error calling Featherless AI: {e}")
        logger.info("Falling back to generating a mock response due to API failure.")
        return generate_mock_response(system_prompt, user_prompt)

def generate_mock_response(system_prompt: str, user_prompt: str) -> str:
    """
    Generates realistic markdown mock responses based on the agent type in the system prompt.
    """
    # Parse niche/audience/goal from user_prompt
    import re
    niche_match = re.search(r"Niche:\s*(.*?)(?:\n|$)", user_prompt, re.IGNORECASE)
    audience_match = re.search(r"Audience:\s*(.*?)(?:\n|$)", user_prompt, re.IGNORECASE)
    goal_match = re.search(r"Goal:\s*(.*?)(?:\n|$)", user_prompt, re.IGNORECASE)

    niche = niche_match.group(1).strip() if niche_match else "Gaming"
    audience = audience_match.group(1).strip() if audience_match else "Indian Gen Z"
    goal = goal_match.group(1).strip() if goal_match else "Grow YouTube channel"

    system_prompt_lower = system_prompt.lower()

    if "you are the trend scout agent" in system_prompt_lower:
        return f"""# Trend Scout Report: {niche} for {audience}

## 1. Trending Topics & Search Velocity
* **AI-Enhanced Playthroughs & Live Mods** (Velocity: +180% MoM)
  * Audiences are craving interactive gaming content where AI changes the rules in real-time.
* **Speedrunning with Localised Challenges** (Velocity: +95% MoM)
  * Short-form video challenges are blowing up, specifically on YouTube Shorts and Instagram Reels.
* **Nostalgic Gaming Revivals** (Velocity: +60% MoM)
  * Retro-style gaming or playing old school games with modern commentary.

## 2. Growth Opportunities & Scoring
* **Opportunity: Interactive Streams using AI voice changers**
  * **Opportunity Score:** 9.2/10
  * **Ease of Implementation:** Medium
* **Opportunity: Short-form 'Did you know?' Lore Videos**
  * **Opportunity Score:** 8.7/10
  * **Ease of Implementation:** High

## 3. Growth Recommendations
1. Focus heavily on YouTube Shorts (60%) and long-form commentary videos (40%) to leverage current algorithm biases.
2. Incorporate localized pop-culture references and Hinglish/slang vocabulary to build deep authenticity with {audience}.
3. Create a unified branding aesthetic using high-saturation neon color grading.
"""

    elif "you are the competitor analyst agent" in system_prompt_lower:
        return f"""# Competitor Analysis Report: {niche}

## 1. Competitor Landscape & Patterns
* **Top Creators Analysed**: *GamerX*, *RetroChill*, *TechGen_India*
* **Content Cadence**: 3-4 YouTube Shorts per week, 1 Long-form (12-15 mins) video on weekends.
* **Visual Hook Style**: High-contrast, face-focused thumbnails with bold yellow/white text and expressive emoji usage.
* **Pacing**: Ultra-fast transitions (every 2.5 seconds) with sound effects (whooshes, pop ups).

## 2. Content Gaps Identified
* **Lack of Deep Community Integration**: Competitors treat streams as monologues; there is a gap for highly collaborative streams where the audience designs the challenge.
* **Authentic Localized Humor**: Most channels copy Western formats directly; there is a gap for highly localized context, memes, and commentary targeting {audience}.
* **Lore-Based Deep Dives**: Standard content is heavily gameplay-oriented, leaving room for lore breakdowns.

## 3. Performance Benchmarks
* **Target CTR**: 7.5% - 9.0%
* **Target Audience Retention**: 55% at the 1-minute mark for long-form.
* **Shorts Loop Rate**: >110% (requires a seamless hook at the end of the short).
"""

    elif "you are the content strategist agent" in system_prompt_lower:
        return f"""# Content Strategy & Weekly Roadmap

## 1. Strategic Goals ({goal})
To achieve the goal of **{goal}** in the **{niche}** niche for **{audience}**, we will establish a two-tier content pipeline: "Algorithmic Discovery" (Shorts) and "Community Retention" (Long-form).

## 2. 7-Day Content Calendar

| Day | Content Format | Working Title | Target Platform | Distribution & Hook Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **Day 1** | YouTube Short | "This AI Mod Broke My Game..." | YouTube Shorts | Start immediately with gameplay chaos. Loop at the end. |
| **Day 2** | Long-form Video | "I Let AI Control My Gaming Setup for 24 Hours" | YouTube (Long) | High concept challenge. Pin comments requesting input. |
| **Day 3** | Community Post | Interactive Poll: "Which game should AI modify next?" | YouTube Community | Build anticipation and get feedback for the next video. |
| **Day 4** | YouTube Short | "The Secret Lore Behind {niche}'s Scariest Level" | YouTube Shorts | Focus on storytelling and curiosity hook. |
| **Day 5** | Long-form Video | "Speedrunning {niche} but every death spawns a boss" | YouTube (Long) | Highly engaging challenge format based on Trend Scout insights. |
| **Day 6** | YouTube Short | "Top 3 Hidden Gaps in Competitor Channels" | YouTube Shorts | Edutainment/Behind-the-scenes insights. |
| **Day 7** | Live Stream | "Playing {niche} with Chat Controls (AI Voice Activator)" | YouTube Live | Directly address audience engagement gaps. |

## 3. Publishing & Growth Guidelines
* **Optimal Upload Times**: 4:00 PM - 7:00 PM IST (aligning with {audience} leisure hours).
* **Cross-Promotion**: Cut long-form videos into 3-4 bite-sized shorts with a clear pin link to the full video.
"""

    elif "you are the copywriter agent" in system_prompt_lower:
        return f"""# Content Brief & Writing Assets

## 1. Core Concept: "I Let AI Control My Gaming Setup for 24 Hours"
* **Primary Objective**: Drive maximum CTR and viewer retention using an interactive, high-stakes AI challenge.
* **Tone**: Energetic, humorous, chaotic, yet structured.

## 2. Dynamic Video Hook Options
* **Hook 1 (High Energy)**: "I gave an AI full access to my PC while playing the hardest level in {niche}... and it immediately deleted my save file. Here's how this disaster happened."
* **Hook 2 (Curiosity-based)**: "This AI knows {niche} better than the developers. I tested if it could beat my high score, but it did something I never expected."

## 3. Video Structure / Outline
1. **The Hook (0:00 - 0:45)**: The setup, the rules (AI controls keypresses), and the penalty.
2. **The First Challenge (0:45 - 3:00)**: Initial success, AI starts trolling, funny moments.
3. **The Crisis (3:00 - 6:00)**: The AI makes a major mistake, almost failing the run. Localized commentary.
4. **The Resolution (6:00 - 9:00)**: Epic final attempt. Did the AI win or fail?
5. **Outro & CTA (9:00 - 10:00)**: Call to subscribe, promote the Day 7 livestream.

## 4. Title Recommendations (5 Options)
1. **I Let AI Play {niche}... And It Trolled Me 💀**
2. **Can ChatGPT Beat The Hardest Boss in {niche}?**
3. **I Played {niche} But AI Controls My Keyboard!**
4. **How AI Just Changed The Way We Play {niche} Forever**
5. **My Viewer-Built AI Played {niche} (Pure Chaos)**
"""

    elif "you are the review agent" in system_prompt_lower:
        return f"""# Quality Review & Optimization Report

## 1. Overall Strategy Rating: 9.2 / 10
The proposed workflow is highly cohesive. The Copywriter's concepts directly exploit the content gaps identified by the Competitor Analyst and use the AI-interaction trends spotted by the Trend Scout.

## 2. Optimization Recommendations
* **Hook Tuning**: The Copywriter's first hook starts strong but is slightly too wordy. Reduce the length of the hook explanation by 15% to increase retention in the first 5 seconds.
* **Thumbnail Suggestions**: For Title 1 ("I Let AI Play {niche}... And It Trolled Me 💀"), use a split-screen thumbnail showing a shocked face with purple/neon lighting on the left, and a retro retro-futuristic AI brain holding a controller on the right.
* **Title Optimization**: Title 3 has the highest click-through-rate potential. Recommend using: **"I Played {niche} But AI Controls My Keyboard!"** as the primary title, and Title 1 as a backup if CTR is below 6% in the first 2 hours.

## 3. Final Recommendation
Approved for execution. Proceed with producing the Day 2 long-form concept and slice the Day 1 Short directly from its funniest moment.
"""

    return f"Default mock response for niche: {niche}, audience: {audience}, goal: {goal}."
