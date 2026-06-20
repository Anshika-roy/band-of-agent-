# CreatorOps — Multi-Agent Marketing Operations Platform

CreatorOps is a multi-agent AI marketing operations dashboard built for the **Band of Agents Hackathon**. 

It helps marketing teams, content agencies, and content creators design, research, plan, and optimize their strategy using five collaborating, specialized AI agents running on top of **Featherless AI**.

---

## 🏗️ Project Architecture

```
creatorops/
├── backend/            # Python FastAPI backend
│   ├── agents/         # AI agent modules (Trend, Competitor, Strategist, etc.)
│   ├── services/       # Integration layers (Featherless AI, Band AI placeholders)
│   ├── workflows/      # Multi-agent choreography engine
│   └── main.py         # Entry API server
└── frontend/           # Next.js 15 frontend application
    ├── app/            # App router, globals and layout
    ├── components/     # UI primitives & custom Dashboard components
    ├── services/       # Backend API communication clients
    └── types/          # TypeScript interface definitions
```

---

## 🤖 Meet the Band of Agents

The workflow executes sequentially, with each agent building on the findings of the previous agent:

1. **Trend Scout Agent**: Scans the input niche, target audience, and growth goals to identify search velocity, emerging opportunities, and growth suggestions.
2. **Competitor Analyst Agent**: Uses the Trend Scout's output to find gaps in competitors' upload frequency, thumbnail templates, and hook formulas.
3. **Content Strategist Agent**: Synthesizes the Trend and Competitor reports to design a high-level positioning strategy and a detailed **7-Day Content Calendar**.
4. **Copywriter Agent**: Selects the top idea from the Content Calendar and engineers high-retention video hooks, a script outline, and **5 high-CTR titles**.
5. **Review Agent**: Audits the entire package, grades the alignment (1-10), and produces an optimization checklist with design guidelines.

---

## ⚙️ Future Band AI Integration

CreatorOps has been designed from the ground up for compatibility with the **Band AI** agent communications protocol.

We have isolated communication logic inside `backend/services/band_service.py` with placeholder definitions for `send_to_band()` and `read_band_messages()`. In a future release, the linear sequential chain in `creator_workflow.py` can be refactored into a decentralized, event-driven agent mesh:
- Agents will run asynchronously as individual Band nodes.
- They will communicate by publishing reports to designated channels (e.g., `creatorops/trends`) and subscribing to responses.

---

## 🚀 Setup & Local Running

### Prerequisites
- Node.js v18.0+
- Python 3.10+

### Step 1: Start Backend (FastAPI)
Please refer to the [Backend README](backend/README.md) for full configuration.
```bash
cd backend
python -m venv venv
# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
cp env.example .env  # Add FEATHERLESS_API_KEY
python main.py
```

### Step 2: Start Frontend (Next.js)
Please refer to the [Frontend README](frontend/README.md) (once initialized) for details.
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

---

## 🌎 Deployment

- **Frontend**: Deploy to **Vercel** out-of-the-box (configure backend URL as an environment variable).
- **Backend**: Deploy to **Railway** using the provided `requirements.txt` and automatic Uvicorn start config.
