import React, { useState } from 'react'
import { Player, TeamColor } from '../api'
import { setGoalie } from '../api'
import { useGameStore } from '../store'

interface GoalieSelectorProps {
  team: TeamColor
  players: Player[]
  currentGoalie: number
  onClose: () => void
}

const GoalieSelector: React.FC<GoalieSelectorProps> = ({
  team,
  players,
  currentGoalie,
  onClose
}) => {
  const [selectedGoalie, setSelectedGoalie] = useState(currentGoalie)
  const [isSaving, setIsSaving] = useState(false)
  const { setLoading, setError } = useGameStore()

  const handleSave = async () => {
    if (selectedGoalie === currentGoalie) {
      onClose()
      return
    }

    setIsSaving(true)
    setLoading(true)
    setError(null)

    try {
      const updatedState = await setGoalie(team, selectedGoalie)
      useGameStore.getState().setGameState(updatedState)
      onClose()
    } catch (error) {
      setError('Failed to update goalie')
      console.error('Goalie update failed:', error)
    } finally {
      setIsSaving(false)
      setLoading(false)
    }
  }

  const teamName = team === 'WHITE' ? 'White Team' : 'Blue Team'
  const teamColor = team === 'WHITE' ? 'white' : 'blue'

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold">Set {teamName} Goalie</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          <div className="space-y-3">
            {players.map((player) => (
              <label
                key={player.cap}
                className={`
                  flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-colors
                  ${selectedGoalie === player.cap
                    ? 'border-waterpolo-blue bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <input
                  type="radio"
                  name="goalie"
                  value={player.cap}
                  checked={selectedGoalie === player.cap}
                  onChange={(e) => setSelectedGoalie(parseInt(e.target.value))}
                  className="h-4 w-4 text-waterpolo-blue focus:ring-waterpolo-blue border-gray-300"
                />
                <div className="flex-1">
                  <div className="font-medium">
                    #{player.cap} {player.name || `Player ${player.cap}`}
                  </div>
                  {player.is_goalie && (
                    <div className="text-sm text-gray-500">Goalie</div>
                  )}
                </div>
                {selectedGoalie === player.cap && (
                  <div className="text-waterpolo-blue">
                    ✓
                  </div>
                )}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="btn-secondary"
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn-primary"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Goalie'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default GoalieSelector
