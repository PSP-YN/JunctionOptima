import os
import httpx
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configuration from environment variables
AI_PROVIDER = os.getenv("AI_PROVIDER", "google-gen-ai")  # options: google-gen-ai, ollama
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
GOOGLE_MODEL = os.getenv("GOOGLE_MODEL", "gemini-3.1-flash-lite")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "gemma4")

# Initialize Google Gen AI if provider is selected
if AI_PROVIDER == "google-gen-ai" and GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)

async def generate_content(prompt: str) -> str:
    """
    Generates content based on the selected AI provider in the environment.
    """
    if AI_PROVIDER == "google-gen-ai":
        return await _generate_google_ai(prompt)
    elif AI_PROVIDER == "ollama":
        return await _generate_ollama_ai(prompt)
    else:
        raise ValueError(f"Unsupported AI provider: {AI_PROVIDER}")

async def _generate_google_ai(prompt: str) -> str:
    if not GOOGLE_API_KEY:
        return "Error: GOOGLE_API_KEY not set in environment."
    
    try:
        model = genai.GenerativeModel(GOOGLE_MODEL)
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return f"Google Gen AI Error: {str(e)}"

async def _generate_ollama_ai(prompt: str) -> str:
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False
                },
                timeout=60.0
            )
            response.raise_for_status()
            return response.json().get("response", "")
    except Exception as e:
        return f"Ollama Error: {str(e)}"
