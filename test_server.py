from fastapi import FastAPI
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

@app.get("/")
async def root():
    logger.info("✅ Test OK")
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    logger.info("🚀 Démarrage du serveur de test...")
    uvicorn.run(app, host="127.0.0.1", port=8002)
