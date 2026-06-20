# CreatorOps Backend

This is the FastAPI multi-agent backend for **CreatorOps**, built for the Band of Agents Hackathon.

## Features

- **FastAPI / Async Python**: High performance endpoints using asynchronous coroutines.
- **5 Specialized Collaborating Agents**: Trend Scout, Competitor Analyst, Content Strategist, Copywriter, and Review Agent.
- **Featherless AI Integration**: Reusable service calling Featherless API (OpenAI compatible) with a robust mock fallback for developer testing.
- **Band AI Placeholder Setup**: Prepared service module showcasing how to migrate this architecture to decentralized, event-driven agent meshes.

---

## Getting Started

### Prerequisites

- Python 3.10+ (Tested on Python 3.13)
- Pip (Python Package Manager)

### Installation

1. Navigate to the backend directory:
   ```bash
   cd creatorops/backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\activate
     ```
   - **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```

4. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

---

## Configuration

Create a `.env` file in the `backend/` directory by copying `.env.example`:

```bash
cp env.example .env
```

Edit the `.env` file and fill in your Featherless AI API key:

```env
FEATHERLESS_API_KEY=your_featherless_api_key_here
FEATHERLESS_MODEL=meta-llama/Meta-Llama-3.1-8B-Instruct
PORT=8000
HOST=0.0.0.0
```

> [!NOTE]
> If `FEATHERLESS_API_KEY` is not provided or set to a mock string, the platform will automatically run in **demo/mock mode**, providing realistic predefined responses so you can fully test the frontend and API integration without incurring costs.

---

## Running the Server

Run the development server using Uvicorn:

```bash
python main.py
```

The API will be available at: [http://localhost:8000](http://localhost:8000)
Interactive Swagger API documentation is available at: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Testing the API

With the server running, you can test the multi-agent generation flow using the test script:

```bash
python test_backend.py
```

---

## Deployment (Railway)

To deploy this backend to Railway:

1. Push your repository to GitHub.
2. Go to [Railway.app](https://railway.app) and link your project.
3. Add environment variables:
   - `FEATHERLESS_API_KEY`
   - `FEATHERLESS_MODEL` (Optional, defaults to `meta-llama/Meta-Llama-3.1-8B-Instruct`)
   - `PORT` (Railway sets this automatically)
4. Deploy. Railway will automatically detect the FastAPI app via Uvicorn.
