# NCAA Water Polo Score Sheet - Voice-Driven Web App

A complete web application that replaces hand-filled NCAA water polo score sheets with a voice-driven workflow. Operators use push-to-talk to record voice commands like "white 3 goal at 2:34, assist 9", which are automatically transcribed, parsed, and used to update a live NCAA scoresheet that can be exported as a print-ready PDF.

## 🎯 Features

- **Voice-Driven Workflow**: Push-to-talk interface for natural voice commands
- **Real-Time Transcription**: Uses faster-whisper for accurate speech recognition
- **Deterministic Parsing**: Regex-based voice command parsing for reliability
- **Live Scoreboard**: Real-time score tracking with period breakdowns
- **NCAA Compliance**: Follows official NCAA water polo scoresheet format
- **OCR Roster Import**: Extract team rosters from photos
- **PDF Export**: Generate print-ready scoresheets with all data
- **Manual Override**: Quick buttons for manual event entry
- **Undo/Redo**: Full event history with undo capability

## 🏗️ Architecture

### Backend (Python FastAPI)
- **ASR**: faster-whisper for speech recognition
- **Parser**: Deterministic regex patterns for voice commands
- **State Management**: In-memory game state with JSON persistence
- **OCR**: pytesseract for roster extraction
- **PDF Export**: PyMuPDF for scoresheet generation
- **API**: RESTful endpoints for all operations

### Frontend (React + TypeScript)
- **Voice Interface**: Push-to-talk with MediaRecorder API
- **State Management**: Zustand for client-side state
- **UI Components**: TailwindCSS for modern, responsive design
- **Real-time Updates**: Live scoreboard and event feed
- **Roster Management**: Interactive roster editing with OCR

## 🚀 Quick Start

### Prerequisites

1. **Python 3.8+**
2. **Node.js 16+**
3. **FFmpeg** (for audio conversion)
4. **Tesseract OCR** (for roster extraction)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd voiceToScoreSheet
```

2. **Set up the backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

3. **Set up the frontend**
```bash
cd ../frontend
npm install
```

4. **Add the NCAA blank scoresheet**
```bash
# Place your NCAA blank scoresheet PDF in:
cp /path/to/ncaa_scoresheet_blank.pdf backend/assets/
```

### Running the Application

1. **Start the backend** (Terminal 1)
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

2. **Start the frontend** (Terminal 2)
```bash
cd frontend
npm run dev
```

3. **Open the application**
- Navigate to `http://localhost:5173`
- Complete the setup page with team information
- Start the game and begin voice scoring

## 🎤 Voice Commands

The system recognizes natural voice commands:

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

## 📋 Usage Workflow

1. **Setup**: Enter team names, location, referees, and rosters
2. **Voice Input**: Hold microphone button and speak commands
3. **Confirmation**: Review parsed commands before confirming
4. **Live Tracking**: Monitor scores and events in real-time
5. **Export**: Generate PDF scoresheets for official records

## 🛠️ Development

### Project Structure
```
voiceToScoreSheet/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application
│   │   ├── models.py        # Pydantic models
│   │   ├── asr.py           # Speech recognition
│   │   ├── parser.py        # Voice command parsing
│   │   ├── state.py         # Game state management
│   │   ├── ocr.py           # Roster OCR
│   │   ├── pdf_export.py    # PDF generation
│   │   └── coords.json      # PDF coordinate mapping
│   ├── assets/
│   │   └── ncaa_scoresheet_blank.pdf
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/          # Main pages
│   │   ├── api.ts          # API integration
│   │   └── store.ts        # State management
│   └── package.json
└── README.md
```

### Adding New Voice Commands

1. **Backend**: Add regex pattern to `parser.py`
2. **Frontend**: Update `EventConfirmCard` component
3. **State**: Add handling in `state.py` if needed
4. **Test**: Verify command recognition and processing

### Customizing PDF Coordinates

The `coords.json` file defines where to stamp data on the PDF:

1. Open the blank PDF in a PDF viewer
2. Measure pixel coordinates of key elements
3. Update coordinates in `coords.json`
4. Test with the export function

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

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
```

### Whisper Models

- `tiny.en`: Fastest, least accurate
- `small.en`: Balanced (default)
- `medium.en`: More accurate, slower
- `large.en`: Most accurate, slowest

## 📊 API Endpoints

### Core Endpoints
- `POST /transcribe` - Transcribe audio to text
- `POST /parse` - Parse voice command
- `POST /events` - Add new event
- `POST /undo` - Undo last event
- `GET /state` - Get game state
- `POST /period` - Set current period

### Roster Management
- `POST /roster/ocr` - Extract roster from image
- `POST /roster/set` - Set team rosters
- `POST /goalie` - Set active goalie

### Export
- `GET /export/pdf` - Export game as PDF

## 🧪 Testing

### Manual Testing

Test the following voice commands:

1. "white 3 goal at 2:34, assist 9 second" → Should add goal to WHITE #3
2. "white 3 attempt at 5:40" → Should increment WHITE #3 attempts
3. "dark goalie save at 1:12" → Should add save to BLUE goalie
4. "exclusion on white 5 at 0:58" → Should add exclusion to WHITE #5
5. "white timeout at 1:30 full" → Should add timeout
6. "undo last" → Should reverse most recent event

### Acceptance Criteria

- ✅ Voice commands are accurately transcribed
- ✅ Events are correctly parsed and added to game state
- ✅ Scores are computed from goals
- ✅ Attempts and saves are recorded in top grid only
- ✅ Remarks include only goals, fouls, and timeouts
- ✅ PDF export shows all data in correct positions
- ✅ Undo functionality works correctly

## 🚨 Troubleshooting

### Common Issues

1. **FFmpeg not found**: Install FFmpeg and ensure it's in PATH
2. **Tesseract not found**: Install Tesseract OCR for roster extraction
3. **Microphone not working**: Check browser permissions
4. **Voice commands not recognized**: Ensure clear speech and proper format
5. **PDF export fails**: Check that blank PDF exists in assets directory

### Browser Compatibility

- **Chrome/Edge**: Full support
- **Firefox**: Full support  
- **Safari**: Limited voice support
- **Mobile**: Touch-optimized interface

## 📝 License

This project is part of the NCAA Water Polo Score Sheet application.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check browser console for errors
4. Verify backend logs for issues
