import React, { useState } from 'react'
import { useGameStore } from '../store'
import { TeamColor, Period } from '../api'
import { addEvent } from '../api'
import { 
  Target, 
  Shield, 
  AlertTriangle, 
  Clock, 
  Trophy, 
  User,
  Plus
} from 'lucide-react'

const ManualEventButtons: React.FC = () => {
  const { gameState, setLoading, setError } = useGameStore()
  const [showModal, setShowModal] = useState<string | null>(null)

  if (!gameState) {
    return null
  }

  const currentPeriod = gameState.meta.period

  const handleManualEvent = async (intent: string, slots: Record<string, any>) => {
    setLoading(true)
    setError(null)

    try {
      const updatedState = await addEvent(intent, slots)
      useGameStore.getState().setGameState(updatedState)
      setShowModal(null)
    } catch (error) {
      setError('Failed to add event')
      console.error('Event addition failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const QuickEventModal: React.FC<{ type: string; onClose: () => void }> = ({ type, onClose }) => {
    const [formData, setFormData] = useState({
      team: 'WHITE' as TeamColor,
      player: 1,
      time: '',
      period: currentPeriod,
      assist: '',
      goalie: 1
    })

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault()
      
      let slots: Record<string, any> = {
        team: formData.team,
        period: formData.period,
        time: formData.time
      }

      switch (type) {
        case 'goal':
          slots = { ...slots, scorer: formData.player, type: 'NATURAL' }
          if (formData.assist) slots.assist = parseInt(formData.assist)
          break
        case 'attempt':
          slots = { ...slots, shooter: formData.player, type: 'SHOT' }
          break
        case 'save':
          slots = { ...slots, goalie_cap: formData.goalie, type: 'GOALIE_SAVE' }
          break
        case 'foul':
          slots = { ...slots, player: formData.player, type: 'EXCLUSION', severity: 'E1' }
          break
        case 'timeout':
          slots = { ...slots, kind: 'FULL' }
          break
        case 'sprint':
          slots = { ...slots, period: formData.period }
          break
      }

      handleManualEvent(type, slots)
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-bold capitalize">Add {type}</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Team
              </label>
              <select
                value={formData.team}
                onChange={(e) => setFormData({ ...formData, team: e.target.value as TeamColor })}
                className="input-field w-full"
              >
                <option value="WHITE">White Team</option>
                <option value="BLUE">Blue Team</option>
              </select>
            </div>

            {(type === 'goal' || type === 'attempt' || type === 'foul') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Player Cap #
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.player}
                  onChange={(e) => setFormData({ ...formData, player: parseInt(e.target.value) })}
                  className="input-field w-full"
                />
              </div>
            )}

            {type === 'save' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Goalie Cap #
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.goalie}
                  onChange={(e) => setFormData({ ...formData, goalie: parseInt(e.target.value) })}
                  className="input-field w-full"
                />
              </div>
            )}

            {type === 'goal' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Assist Cap # (Optional)
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={formData.assist}
                  onChange={(e) => setFormData({ ...formData, assist: e.target.value })}
                  className="input-field w-full"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time (M:SS)
              </label>
              <input
                type="text"
                placeholder="2:34"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Period
              </label>
              <select
                value={formData.period}
                onChange={(e) => setFormData({ ...formData, period: e.target.value as Period })}
                className="input-field w-full"
              >
                <option value={1}>Period 1</option>
                <option value={2}>Period 2</option>
                <option value={3}>Period 3</option>
                <option value={4}>Period 4</option>
                <option value="OT1">Overtime 1</option>
                <option value="OT2">Overtime 2</option>
                <option value="OT3">Overtime 3</option>
              </select>
            </div>

            <div className="flex space-x-4 pt-4">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" className="btn-primary flex-1">
                Add {type}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  const buttons = [
    { type: 'goal', label: 'Goal', icon: Target, color: 'bg-green-500 hover:bg-green-600' },
    { type: 'attempt', label: 'Attempt', icon: Target, color: 'bg-blue-500 hover:bg-blue-600' },
    { type: 'save', label: 'Save', icon: Shield, color: 'bg-purple-500 hover:bg-purple-600' },
    { type: 'foul', label: 'Foul', icon: AlertTriangle, color: 'bg-red-500 hover:bg-red-600' },
    { type: 'timeout', label: 'Timeout', icon: Clock, color: 'bg-yellow-500 hover:bg-yellow-600' },
    { type: 'sprint', label: 'Sprint', icon: Trophy, color: 'bg-indigo-500 hover:bg-indigo-600' },
  ]

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Manual Events</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {buttons.map(({ type, label, icon: Icon, color }) => (
          <button
            key={type}
            onClick={() => setShowModal(type)}
            className={`
              flex items-center justify-center space-x-2 p-3 rounded-lg text-white font-medium
              transition-colors ${color}
            `}
            disabled={useGameStore.getState().isLoading}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {showModal && (
        <QuickEventModal
          type={showModal}
          onClose={() => setShowModal(null)}
        />
      )}
    </div>
  )
}

export default ManualEventButtons
