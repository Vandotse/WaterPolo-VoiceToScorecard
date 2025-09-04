from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # ASR settings
    whisper_model: str = "small.en"
    whisper_device: str = "cpu"
    
    # Feature flags
    llm_fallback_enabled: bool = False
    
    # File paths
    ncaa_blank_pdf: str = "assets/ncaa_scoresheet_blank.pdf"
    coords_config: str = "coords.json"
    game_state_file: str = "gameState.json"
    
    # API settings
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    
    # CORS settings
    cors_origins: list = ["http://localhost:5173"]
    
    class Config:
        env_file = ".env"
        env_prefix = "WATERPOLO_"

settings = Settings()
