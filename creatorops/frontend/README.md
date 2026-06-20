# CreatorOps Frontend

This is the Next.js 15 frontend for **CreatorOps**, built for the Band of Agents Hackathon.

## Features

- **Next.js 15 & React 19**: Ultra-modern framework using React Server and Client Components.
- **Bespoke Glassmorphism Theme**: High-end dark startup styling built using Tailwind CSS.
- **Workflow Pipeline Visualization**: Interactive SVG pipeline showing active, completed, and pending agents.
- **Live Activity Console**: Simulates and tracks logs for each agent (Trend Scout, Competitor Analyst, Content Strategist, Copywriter, Review Agent) as they run.
- **Results Tabs & Custom Markdown Parser**: View parsed reports for each agent, copy markdown with a single click, and browse data-rich calendars and outlines.

---

## Getting Started

### Prerequisites

- Node.js v18.0+
- npm (Node Package Manager)

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd creatorops/frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. (Optional) Set environment variables. By default, the application calls the FastAPI backend on `http://localhost:8000`. If your backend runs elsewhere (e.g. Railway), create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```

---

## Running the Development Server

Start the local server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to interact with the SaaS dashboard.

---

## Deployment (Vercel)

The easiest way to deploy this frontend is to use [Vercel](https://vercel.com):

1. Commit and push your changes to GitHub.
2. Link your repository in Vercel.
3. Configure the environment variable:
   - `NEXT_PUBLIC_API_URL` (Points to your deployed Railway backend).
4. Click **Deploy**.
