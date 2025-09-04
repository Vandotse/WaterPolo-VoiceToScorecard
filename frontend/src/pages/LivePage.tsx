import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../store'
import { getGameState, parseCommand, addEvent, undoLastEvent } from '../api'
import { ParseResponse } from '../api'
import { 
  ArrowLeft, 
  Undo2, 
  Settings, 
  Users,
  Mic,
  MicOff
} from 'lucide-react'

// Import components
import PushToTalk from '../components/PushToTalk'
import EventConfirmCard from '../components/EventConfirmCard'
import Scoreboard from '../components/Scoreboard'
import PeriodSelector from '../components/PeriodSelector'
import EventsFeed from '../components/EventsFeed'
import TopGridView from '../components/TopGridView'
import ManualEventButtons from '../components/ManualEventButtons'
import ExportButton from '../components/ExportButton'
import RosterEditor from '../components/RosterEditor'
import GoalieSelector from '../components/GoalieSelector'

const LivePage: React.FC = () => {
  const navigate = useNavigate()
  const { gameState, setGameState, setLoading, setError, getCurrentPeriod } = useGameStore()
  
  const [pendingEvent, setPendingEvent] = useState<ParseResponse | null>(null)
  const [showRosterEditor, setShowRosterEditor] = useState<{
    team: 'WHITE' | 'BLUE' | null
    players: any[]
  }>({ team: null, players: [] })
  const [showGoalieSelector, setShowGoalieSelector] = useState<{
    team: 'WHITE' | 'BLUE' | null
  }>({ team: null })

  useEffect(() => {
    // Load game state on mount
    const loadGameState = async () => {
      try {
        const state = await getGameState()
        setGameState(state)
      } catch (error) {
        console.error('Failed to load game state:', error)
        setError('Failed to load game state')
      }
    }
    
    loadGameState()
  }, [setGameState, setError])

  const handleTranscription = async (text: string, confidence: number) => {
    if (!text.trim()) return

    setLoading(true)
    setError(null)

    try {
      const currentPeriod = getCurrentPeriod()
      const parseResult = await parseCommand(text, currentPeriod)
      setPendingEvent(parseResult)
    } catch (error) {
      setError('Failed to parse voice command')
      console.error('Parse failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmEvent = async () => {
    if (!pendingEvent) return

    setLoading(true)
    setError(null)

    try {
      const updatedState = await addEvent(pendingEvent.intent, pendingEvent.slots)
      setGameState(updatedState)
      setPendingEvent(null)
    } catch (error) {
      setError('Failed to add event')
      console.error('Event addition failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditEvent = () => {
    // For now, just discard and let user try again
    // In a full implementation, this would open an edit modal
    setPendingEvent(null)
  }

  const handleDiscardEvent = () => {
    setPendingEvent(null)
  }

  const handleUndo = async () => {
    setLoading(true)
    setError(null)

    try {
      const updatedState = await undoLastEvent()
      setGameState(updatedState)
    } catch (error) {
      setError('Failed to undo last event')
      console.error('Undo failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditEventFromFeed = (eventId: string) => {
    // Find the event in history and allow editing
    // For now, just show a message
    alert('Event editing not yet implemented')
  }

  const handleDeleteEventFromFeed = async (eventId: string) => {
    // For now, just undo the last event
    // In a full implementation, this would remove the specific event
    await handleUndo()
  }

  const handleRosterEdit = (team: 'WHITE' | 'BLUE') => {
    if (gameState) {
      setShowRosterEditor({
        team,
        players: gameState.teams[team]
      })
    }
  }

  const handleGoalieSet = (team: 'WHITE' | 'BLUE') => {
    setShowGoalieSelector({ team })
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-waterpolo-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading game state...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Setup</span>
              </button>
              
              <div className="h-6 w-px bg-gray-300" />
              
              <h1 className="text-xl font-semibold">
                {gameState.meta.team_white_name || 'White'} vs {gameState.meta.team_blue_name || 'Blue'}
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleUndo}
                disabled={!gameState.history.length || useGameStore.getState().isLoading}
                className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50"
              >
                <Undo2 className="w-4 h-4" />
                <span>Undo</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleRosterEdit('WHITE')}
                  className="p-2 text-gray-600 hover:text-gray-800"
                  title="Edit White Team Roster"
                >
                  <Users className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleRosterEdit('BLUE')}
                  className="p-2 text-gray-600 hover:text-gray-800"
                  title="Edit Blue Team Roster"
                >
                  <Users className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Voice Input & Events */}
          <div className="space-y-6">
            {/* Voice Input */}
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <Mic className="w-5 h-5 text-waterpolo-blue" />
                <h2 className="text-lg font-semibold">Voice Input</h2>
              </div>
              
              <PushToTalk
                onTranscription={handleTranscription}
                disabled={useGameStore.getState().isLoading}
              />
            </div>

            {/* Pending Event Confirmation */}
            {pendingEvent && (
              <EventConfirmCard
                parseResult={pendingEvent}
                onConfirm={handleConfirmEvent}
                onEdit={handleEditEvent}
                onDiscard={handleDiscardEvent}
              />
            )}

            {/* Manual Events */}
            <ManualEventButtons />

            {/* Period Selector */}
            <PeriodSelector />
          </div>

          {/* Center Column - Scoreboard & Grid */}
          <div className="space-y-6">
            <Scoreboard />
            <TopGridView />
          </div>

          {/* Right Column - Events & Export */}
          <div className="space-y-6">
            <EventsFeed
              onEditEvent={handleEditEventFromFeed}
              onDeleteEvent={handleDeleteEventFromFeed}
            />
            
            <ExportButton />
          </div>
        </div>

        {/* Error Display */}
        {useGameStore.getState().error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800">{useGameStore.getState().error}</p>
          </div>
        )}
      </div>

      {/* Modals */}
      {showRosterEditor.team && (
        <RosterEditor
          team={showRosterEditor.team}
          players={showRosterEditor.players}
          onUpdate={(updatedPlayers) => {
            // Handle roster update
            setShowRosterEditor({ team: null, players: [] })
          }}
          onClose={() => setShowRosterEditor({ team: null, players: [] })}
        />
      )}

      {showGoalieSelector.team && gameState && (
        <GoalieSelector
          team={showGoalieSelector.team}
          players={gameState.teams[showGoalieSelector.team]}
          currentGoalie={gameState.active_goalie[showGoalieSelector.team]}
          onClose={() => setShowGoalieSelector({ team: null })}
        />
      )}
    </div>
  )
}

export default LivePage
