# NCAA Water Polo Score Sheet Backend

This is the backend API for the voice-driven NCAA water polo score sheet application.

## Features

- **Speech Recognition**: Uses faster-whisper for accurate voice transcription
- **Deterministic Parsing**: Regex-based voice command parsing for reliable event extraction
- **Game State Management**: In-memory state with JSON persistence
- **OCR Support**: Extract rosters from photos using pytesseract
- **PDF Export**: Generate stamped NCAA scoresheets using PyMuPDF
- **RESTful API**: FastAPI-based endpoints for all operations

## Prerequisites

Before running the backend, ensure you have the following installed:

1. **Python 3.8+**
2. **FFmpeg** - for audio conversion
3. **Tesseract OCR** - for roster extraction (optional)

### Installing FFmpeg

**macOS:**
```bash
brew install ffmpeg
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install ffmpeg
```

**Windows:**
Download from https://ffmpeg.org/download.html and add to PATH

### Installing Tesseract OCR

**macOS:**
```bash
brew install tesseract
```

**Ubuntu/Debian:**
```bash
sudo apt install tesseract-ocr
```

**Windows:**
Download from https://github.com/UB-Mannheim/tesseract/wiki

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Place the NCAA blank scoresheet PDF in the assets directory:
```bash
cp /path/to/ncaa_scoresheet_blank.pdf assets/
```

## Configuration

Create a `.env` file in the backend directory to customize settings:

```env
# ASR Settings
WATERPOLO_WHISPER_MODEL=small.en
WATERPOLO_WHISPER_DEVICE=cpu

# Feature Flags
WATERPOLO_LLM_FALLBACK_ENABLED=false

# File Paths
WATERPOLO_NCAA_BLANK_PDF=assets/ncaa_scoresheet_blank.pdf
WATERPOLO_COORDS_CONFIG=coords.json
WATERPOLO_GAME_STATE_FILE=gameState.json

# API Settings
WATERPOLO_API_HOST=0.0.0.0
WATERPOLO_API_PORT=8000
```

## Running the Server

Start the development server:

```bash
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Core Endpoints

- `POST /transcribe` - Transcribe audio file to text
- `POST /parse` - Parse voice command text
- `POST /events` - Add new event to game state
- `POST /undo` - Undo last event
- `GET /state` - Get current game state
- `POST /period` - Set current period

### Roster Management

- `POST /roster/ocr` - Extract roster from image
- `POST /roster/set` - Set team rosters
- `POST /goalie` - Set active goalie

### Export

- `GET /export/pdf` - Export game as PDF

## Voice Commands

The system supports the following voice commands:

### Goals
- "white 3 goal at 2:34, assist 9"
- "blue 5 penalty goal at 1:12"
- "white 7 extra man goal at 3:45"

### Attempts
- "white 3 attempt at 5:40"
- "blue 9 attempt at 2:15"

### Saves
- "white goalie save at 1:12"
- "blue 1 save at 4:30"

### Fouls
- "exclusion on white 5 at 0:58"
- "e2 on blue 3 at 2:20"

### Timeouts
- "white timeout at 1:30 full"
- "blue timeout at 0:45 20 second"

### Sprints
- "sprint won by white, first"
- "sprint won by blue, second"

### Corrections
- "undo last"
- "correct: white 3 goal at 2:34"

## Development

### Project Structure

```
backend/
├── app/
│   ├── main.py          # FastAPI application
│   ├── models.py        # Pydantic models
│   ├── settings.py      # Configuration
│   ├── deps.py          # Dependencies
│   ├── asr.py           # Speech recognition
│   ├── parser.py        # Voice command parsing
│   ├── state.py         # Game state management
│   ├── ocr.py           # OCR for rosters
│   ├── pdf_export.py    # PDF generation
│   └── coords.json      # PDF coordinate mapping
├── assets/
│   └── ncaa_scoresheet_blank.pdf
├── requirements.txt
└── README.md
```

### Adding New Voice Commands

To add new voice command patterns:

1. Add the regex pattern to `parser.py`
2. Create a corresponding parse function
3. Add the pattern to the main `parse_voice_command` function
4. Update the game state handling in `state.py` if needed

### Customizing PDF Coordinates

The `coords.json` file defines where to stamp data on the PDF. You can adjust these coordinates by:

1. Opening the blank PDF in a PDF viewer
2. Measuring the pixel coordinates of key elements
3. Updating the coordinates in `coords.json`
4. Testing with the export function

## Troubleshooting

### Common Issues

1. **FFmpeg not found**: Ensure FFmpeg is installed and in your PATH
2. **Tesseract not found**: Install Tesseract OCR for roster extraction
3. **PDF export fails**: Check that the blank PDF exists in the assets directory
4. **Audio transcription fails**: Ensure the audio file is in a supported format

### Logs

The application logs errors to the console. For production deployment, consider using a proper logging framework.

## License

This project is part of the NCAA Water Polo Score Sheet application.
