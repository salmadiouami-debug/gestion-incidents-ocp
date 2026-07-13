from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import httpx
import logging
import os

# Essayer de charger les variables d'environnement depuis un fichier .env
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logging.basicConfig(level=logging.INFO)

logger = logging.getLogger(__name__)

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
if not GROQ_API_KEY:
    logger.warning("GROQ_API_KEY n'est pas définie dans l'environnement.")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Le serveur OCP est en ligne !"}

@app.post("/chat")
async def chat_endpoint(payload: dict, request: Request):

    user_question = payload.get("question")

    if not user_question:
        raise HTTPException(status_code=400, detail="Question manquante")

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:

            response = await client.post(
                GROQ_URL,
                headers={
                    "Authorization": f"Bearer {GROQ_API_KEY}"
                },
                json={
                    "model": "llama-3.3-70b-versatile",
                    "messages": [
                        {
                            "role": "system",
                            "content": "Tu es un assistant expert en support informatique OCP (Office Chérifien des Phosphates). Tu aides les employés à résoudre leurs problèmes techniques (réseau, VPN, imprimante, mot de passe, logiciel, matériel). Réponds en français de manière concise et professionnelle."
                        },
                        {
                            "role": "user",
                            "content": user_question
                        }
                    ]
                }
            )

            data = response.json()
            
            # Handle Groq API errors (invalid key, rate limit, etc.)
            if "error" in data:
                logger.error(f"Groq API error: {data['error']}")
                return {
                    "choices": [{
                        "message": {
                            "role": "assistant",
                            "content": f"⚠️ Le service IA est temporairement indisponible. Veuillez utiliser le bouton 'Signaler un incident' pour créer un ticket directement."
                        }
                    }]
                }

            return data
    except Exception as e:
        logger.error(f"Chat endpoint error: {e}")
        return {
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": "⚠️ Erreur de connexion au service IA. Veuillez réessayer ou utiliser le bouton 'Signaler un incident'."
                }
            }]
        }