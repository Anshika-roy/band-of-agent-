import asyncio
import json
import httpx

async def test_generation():
    url = "http://localhost:8000/generate"
    payload = {
        "niche": "Gaming",
        "audience": "Indian Gen Z",
        "goal": "Grow YouTube channel"
    }
    
    print("Sending request to FastAPI backend /generate...")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(url, json=payload)
            if response.status_code == 200:
                print("SUCCESS!")
                data = response.json()
                print("\n=== Agent Reports Generated ===")
                for key, val in data.items():
                    print(f"\n--- {key.replace('_', ' ').upper()} (First 150 chars) ---")
                    print(val[:150] + "...")
            else:
                print(f"FAILED with status code: {response.status_code}")
                print(response.text)
    except Exception as e:
        print(f"Error connecting to backend: {e}")
        print("Make sure the backend is running on http://localhost:8000")

if __name__ == "__main__":
    asyncio.run(test_generation())
