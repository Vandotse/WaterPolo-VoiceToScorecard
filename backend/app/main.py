from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import uvicorn
from typing import Optional
import json
import os

from .models import GameState, TranscribeRequest, ParseRequest, EventRequest, PeriodRequest, RosterRequest, GoalieRequest
from .asr import transcribe_audio
from .parser import parse_voice_command
from .state import game_state_manager
from .ocr import extract_roster_from_image
from .pdf_export import export_game_to_pdf
from .settings import settings

app = FastAPI(title="NCAA Water Polo Score Sheet API", version="1.0.0")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "NCAA Water Polo Score Sheet API"}

@app.post("/transcribe")
async def transcribe(audio_file: UploadFile = File(...)):
    """Transcribe audio file to text using faster-whisper"""
    try:
        # Save uploaded file temporarily
        temp_path = f"temp_{audio_file.filename}"
        with open(temp_path, "wb") as buffer:
            content = await audio_file.read()
            buffer.write(content)
        
        # Transcribe
        result = await transcribe_audio(temp_path)
        
        # Clean up temp file
        os.remove(temp_path)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/parse")
async def parse_command(request: ParseRequest):
    """Parse voice command text into structured event data"""
    try:
        result = parse_voice_command(request.text, request.current_period)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/events")
async def add_event(request: EventRequest):
    """Add a new event to the game state"""
    try:
        updated_state = game_state_manager.add_event(request.intent, request.slots)
        return updated_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/undo")
async def undo_last_event():
    """Undo the last event"""
    try:
        updated_state = game_state_manager.undo_last_event()
        return updated_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/state")
async def get_game_state():
    """Get current game state"""
    return game_state_manager.get_state()

@app.post("/period")
async def set_period(request: PeriodRequest):
    """Set current period"""
    try:
        updated_state = game_state_manager.set_period(request.period)
        return updated_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/roster/ocr")
async def ocr_roster(image_file: UploadFile = File(...)):
    """Extract roster from uploaded image using OCR"""
    try:
        # Save uploaded file temporarily
        temp_path = f"temp_{image_file.filename}"
        with open(temp_path, "wb") as buffer:
            content = await image_file.read()
            buffer.write(content)
        
        # Extract roster
        roster = await extract_roster_from_image(temp_path)
        
        # Clean up temp file
        os.remove(temp_path)
        
        return roster
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/roster/set")
async def set_roster(request: RosterRequest):
    """Set team rosters"""
    try:
        updated_state = game_state_manager.set_roster(request.white_roster, request.blue_roster)
        return updated_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/goalie")
async def set_goalie(request: GoalieRequest):
    """Set active goalie for a team"""
    try:
        updated_state = game_state_manager.set_goalie(request.team, request.cap)
        return updated_state
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/export/pdf")
async def export_pdf():
    """Export current game state as PDF"""
    try:
        pdf_path = await export_game_to_pdf()
        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename="waterpolo_scoresheet.pdf"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
