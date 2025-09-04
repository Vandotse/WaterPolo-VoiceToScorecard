# NCAA Water Polo Score Sheet Frontend

This is the React frontend for the voice-driven NCAA water polo score sheet application.

## Features

- **Voice Input**: Push-to-talk interface for recording voice commands
- **Real-time Scoreboard**: Live score tracking with period breakdowns
- **Event Management**: Manual event entry and voice command confirmation
- **Roster Management**: Team roster editing with OCR support
- **NCAA Grid View**: Interactive representation of the official scoresheet
- **PDF Export**: Generate print-ready scoresheets
- **Responsive Design**: Works on desktop and tablet devices

## Prerequisites

- Node.js 16+ and npm
- Backend API running on localhost:8000

## Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Usage

### Setup Page

1. **Game Information**: Enter team names, location, game number, and referee names
2. **Roster Management**: 
   - Edit team rosters manually
   - Upload roster photos for automatic OCR extraction
   - Mark goalies for each team
3. **Start Game**: Begin the live scoring session

### Live Page

1. **Voice Commands**: Hold the microphone button and speak commands like:
   - "white 3 goal at 2:34, assist 9"
   - "blue 5 attempt at 1:12"
   - "white goalie save at 3:45"
   - "exclusion on blue 7 at 0:58"

2. **Event Confirmation**: Review parsed voice commands before confirming

3. **Manual Events**: Use quick buttons for common events

4. **Scoreboard**: View live scores and period breakdowns

5. **NCAA Grid**: See the official scoresheet format with all events

6. **Export**: Generate PDF scoresheets for printing

## Voice Commands

The system recognizes the following voice command patterns:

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

## Keyboard Shortcuts

- **Space**: Hold to record voice (alternative to mouse)
- **Escape**: Cancel current operation

## Components

### Core Components
- `PushToTalk`: Voice recording interface
- `EventConfirmCard`: Voice command confirmation
- `Scoreboard`: Live score display
- `PeriodSelector`: Period management
- `TopGridView`: NCAA scoresheet grid

### Management Components
- `RosterEditor`: Team roster editing with OCR
- `GoalieSelector`: Active goalie selection
- `ManualEventButtons`: Quick event entry
- `EventsFeed`: Recent events list
- `ExportButton`: PDF generation

## State Management

The application uses Zustand for state management with the following store:

- `gameState`: Current game data
- `isLoading`: Loading states
- `error`: Error messages
- Computed values: scores, attempts, saves, fouls

## API Integration

All API calls are handled through the `api.ts` module:

- `transcribeAudio()`: Voice transcription
- `parseCommand()`: Voice command parsing
- `addEvent()`: Event creation
- `undoLastEvent()`: Event undo
- `getGameState()`: State retrieval
- `setPeriod()`: Period updates
- `ocrRoster()`: Roster extraction
- `setRoster()`: Roster updates
- `setGoalie()`: Goalie selection
- `exportPDF()`: PDF generation

## Styling

The application uses TailwindCSS for styling with custom components:

- `.btn-primary`: Primary action buttons
- `.btn-secondary`: Secondary action buttons
- `.btn-danger`: Destructive action buttons
- `.input-field`: Form inputs
- `.card`: Content containers
- `.team-white` / `.team-blue`: Team-specific styling

## Development

### Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   ├── pages/              # Main application pages
│   ├── api.ts              # API integration
│   ├── store.ts            # Zustand state management
│   ├── app.tsx             # Main app component
│   ├── main.tsx            # Application entry point
│   └── styles.css          # Global styles
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### Adding New Components

1. Create component file in `src/components/`
2. Export as default
3. Import and use in pages
4. Follow existing patterns for props and styling

### Adding New Voice Commands

1. Update the backend parser with new regex patterns
2. Add corresponding UI handling in `EventConfirmCard`
3. Update the voice command documentation

## Troubleshooting

### Common Issues

1. **Microphone not working**: Check browser permissions
2. **Voice commands not recognized**: Ensure clear speech and proper format
3. **API errors**: Verify backend is running on localhost:8000
4. **OCR not working**: Check image quality and format

### Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Limited voice support
- Mobile: Touch-optimized interface

## Performance

- Voice recording uses WebM format for efficiency
- State updates are batched to prevent excessive re-renders
- Large rosters are virtualized for better performance
- PDF export is handled server-side

## Security

- All API calls use HTTPS in production
- Voice data is processed locally and not stored
- Game data is persisted locally only
- No sensitive data is transmitted

## License

This project is part of the NCAA Water Polo Score Sheet application.
