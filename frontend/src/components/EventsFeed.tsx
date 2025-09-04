import React from 'react'
import { useGameStore } from '../store'
import { GameState } from '../api'
import { Trash2, Edit } from 'lucide-react'

interface EventsFeedProps {
  onEditEvent: (eventId: string) => void
  onDeleteEvent: (eventId: string) => void
}

const EventsFeed: React.FC<EventsFeedProps> = ({ onEditEvent, onDeleteEvent }) => {
  const { gameState } = useGameStore()

  if (!gameState || gameState.history.length === 0) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Events</h3>
        <p className="text-gray-500 text-center py-8">No events recorded yet</p>
      </div>
    )
  }

  const formatEventText = (event: any): string => {
    const { kind, payload } = event
    
    switch (kind) {
      case 'goal':
        const goalType = payload.type === 'PENALTY' ? 'Penalty' : 
                        payload.type === 'EXTRAMAN' ? 'Extra Man' : 'Goal'
        const assistText = payload.assist ? ` (A: ${payload.assist})` : ''
        return `${payload.team} #${payload.scorer} ${goalType}${assistText} • ${payload.time} • P${payload.period}`
        
      case 'attempt':
        return `${payload.team} #${payload.shooter} Attempt • ${payload.time} • P${payload.period}`
        
      case 'save':
        const goalieText = payload.goalie_cap ? ` #${payload.goalie_cap}` : ' Goalie'
        return `${payload.team}${goalieText} Save • ${payload.time} • P${payload.period}`
        
      case 'foul':
        const severityText = payload.severity ? ` ${payload.severity}` : ''
        return `${payload.team} #${payload.player} Exclusion${severityText} • ${payload.time} • P${payload.period}`
        
      case 'timeout':
        const timeoutType = payload.kind ? ` (${payload.kind})` : ''
        return `${payload.team} Timeout${timeoutType} • ${payload.time} • P${payload.period}`
        
      case 'sprint':
        return `Sprint won by ${payload.team} • P${payload.period}`
        
      case 'undo':
        return 'Undo last event'
        
      case 'correct':
        return `Correct: ${payload.correction}`
        
      default:
        return `Unknown: ${JSON.stringify(payload)}`
    }
  }

  const getEventIcon = (kind: string): string => {
    switch (kind) {
      case 'goal':
        return '⚽'
      case 'attempt':
        return '🎯'
      case 'save':
        return '🛡️'
      case 'foul':
        return '⚠️'
      case 'timeout':
        return '⏱️'
      case 'sprint':
        return '🏃'
      case 'undo':
        return '↶'
      case 'correct':
        return '✏️'
      default:
        return '❓'
    }
  }

  const getEventColor = (kind: string): string => {
    switch (kind) {
      case 'goal':
        return 'bg-green-50 border-green-200'
      case 'attempt':
        return 'bg-blue-50 border-blue-200'
      case 'save':
        return 'bg-purple-50 border-purple-200'
      case 'foul':
        return 'bg-red-50 border-red-200'
      case 'timeout':
        return 'bg-yellow-50 border-yellow-200'
      case 'sprint':
        return 'bg-indigo-50 border-indigo-200'
      case 'undo':
        return 'bg-gray-50 border-gray-200'
      case 'correct':
        return 'bg-orange-50 border-orange-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  // Show last 10 events, most recent first
  const recentEvents = gameState.history.slice(-10).reverse()

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Recent Events</h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {recentEvents.map((event, index) => (
          <div
            key={event.id}
            className={`
              flex items-center justify-between p-3 rounded-lg border
              ${getEventColor(event.kind)}
            `}
          >
            <div className="flex items-center space-x-3">
              <span className="text-lg">{getEventIcon(event.kind)}</span>
              <div>
                <div className="font-medium text-sm">
                  {formatEventText(event)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTimestamp(event.timestamp)}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onEditEvent(event.id)}
                className="p-1 text-gray-500 hover:text-blue-600 transition-colors"
                title="Edit event"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDeleteEvent(event.id)}
                className="p-1 text-gray-500 hover:text-red-600 transition-colors"
                title="Delete event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {gameState.history.length > 10 && (
        <div className="mt-3 text-center">
          <p className="text-sm text-gray-500">
            Showing last 10 of {gameState.history.length} events
          </p>
        </div>
      )}
    </div>
  )
}

export default EventsFeed
