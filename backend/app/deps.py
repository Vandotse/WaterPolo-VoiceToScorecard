"""
Dependencies for the FastAPI application
"""
from fastapi import Depends, HTTPException
from typing import Generator
import os

def get_settings():
    """Get application settings"""
    from .settings import settings
    return settings

def ensure_assets_exist():
    """Ensure required asset files exist"""
    from .settings import settings
    
    if not os.path.exists(settings.ncaa_blank_pdf):
        raise HTTPException(
            status_code=500, 
            detail=f"NCAA blank PDF not found at {settings.ncaa_blank_pdf}"
        )
    
    if not os.path.exists(settings.coords_config):
        raise HTTPException(
            status_code=500,
            detail=f"Coordinates config not found at {settings.coords_config}"
        )

def get_game_state_manager():
    """Get the game state manager instance"""
    from .state import game_state_manager
    return game_state_manager
