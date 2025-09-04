import React from 'react'
import { Check, X, Edit } from 'lucide-react'
import { ParseResponse, TeamColor } from '../api'

interface EventConfirmCardProps {
  parseResult: ParseResponse
  onConfirm: () => void
  onEdit: () => void
  onDiscard: () => void
}

const EventConfirmCard: React.FC<EventConfirmCardProps> = ({
  parseResult,
  onConfirm,
  onEdit,
  onDiscard
}) => {
  const formatEventText = (result: ParseResponse): string => {
    const { intent, slots } = result
    
    switch (intent) {
      case 'goal':
        const goalType = slots.type === 'PENALTY' ? 'Penalty' : 
                        slots.type === 'EXTRAMAN' ? 'Extra Man' : 'Goal'
        const assistText = slots.assist ? ` (A: ${slots.assist})` : ''
        return `${slots.team} #${slots.scorer} ${goalType}${assistText} • ${slots.time} • P${slots.period}`
        
      case 'attempt':
        return `${slots.team} #${slots.shooter} Attempt • ${slots.time} • P${slots.period}`
        
      case 'save':
        const goalieText = slots.goalie_cap ? ` #${slots.goalie_cap}` : ' Goalie'
        return `${slots.team}${goalieText} Save • ${slots.time} • P${slots.period}`
        
      case 'foul':
        const severityText = slots.severity ? ` ${slots.severity}` : ''
        return `${slots.team} #${slots.player} Exclusion${severityText} • ${slots.time} • P${slots.period}`
        
      case 'timeout':
        const timeoutType = slots.kind ? ` (${slots.kind})` : ''
        return `${slots.team} Timeout${timeoutType} • ${slots.time} • P${slots.period}`
        
      case 'sprint':
        return `Sprint won by ${slots.team} • P${slots.period}`
        
      case 'undo':
        return 'Undo last event'
        
      case 'correct':
        return `Correct: ${slots.correction}`
        
      default:
        return `Unknown: ${result.normalized_text}`
    }
  }

  const getIntentColor = (intent: string): string => {
    switch (intent) {
      case 'goal':
        return 'bg-green-100 border-green-300 text-green-800'
      case 'attempt':
        return 'bg-blue-100 border-blue-300 text-blue-800'
      case 'save':
        return 'bg-purple-100 border-purple-300 text-purple-800'
      case 'foul':
        return 'bg-red-100 border-red-300 text-red-800'
      case 'timeout':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800'
      case 'sprint':
        return 'bg-indigo-100 border-indigo-300 text-indigo-800'
      case 'undo':
        return 'bg-gray-100 border-gray-300 text-gray-800'
      case 'correct':
        return 'bg-orange-100 border-orange-300 text-orange-800'
      default:
        return 'bg-gray-100 border-gray-300 text-gray-800'
    }
  }

  const getIntentIcon = (intent: string) => {
    switch (intent) {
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

  return (
    <div className={`card border-2 ${getIntentColor(parseResult.intent)}`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{getIntentIcon(parseResult.intent)}</span>
          <h3 className="text-lg font-semibold capitalize">{parseResult.intent}</h3>
        </div>
        <div className="text-sm text-gray-600">
          Confidence: {Math.round(parseResult.confidence * 100)}%
        </div>
      </div>
      
      <div className="mb-4">
        <p className="text-lg font-medium">{formatEventText(parseResult)}</p>
        <p className="text-sm text-gray-600 mt-1">
          Original: "{parseResult.normalized_text}"
        </p>
      </div>
      
      <div className="flex space-x-3">
        <button
          onClick={onConfirm}
          className="btn-primary flex items-center space-x-2"
        >
          <Check className="w-4 h-4" />
          <span>Confirm</span>
        </button>
        
        <button
          onClick={onEdit}
          className="btn-secondary flex items-center space-x-2"
        >
          <Edit className="w-4 h-4" />
          <span>Edit</span>
        </button>
        
        <button
          onClick={onDiscard}
          className="btn-danger flex items-center space-x-2"
        >
          <X className="w-4 h-4" />
          <span>Discard</span>
        </button>
      </div>
    </div>
  )
}

export default EventConfirmCard
