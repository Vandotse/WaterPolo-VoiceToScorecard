import React from 'react'
import { useGameStore } from '../store'
import { Period } from '../api'
import { setPeriod } from '../api'

const PeriodSelector: React.FC = () => {
  const { gameState, setLoading, setError } = useGameStore()
  
  if (!gameState) {
    return null
  }

  const currentPeriod = gameState.meta.period

  const periods: Period[] = [1, 2, 3, 4, 'OT1', 'OT2', 'OT3']

  const handlePeriodChange = async (period: Period) => {
    if (period === currentPeriod) return

    setLoading(true)
    setError(null)
    
    try {
      const updatedState = await setPeriod(period)
      useGameStore.getState().setGameState(updatedState)
    } catch (error) {
      setError('Failed to update period')
      console.error('Period update failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPeriod = (period: Period): string => {
    if (typeof period === 'number') {
      return `Period ${period}`
    } else {
      return `Overtime ${period.slice(2)}`
    }
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Current Period</h3>
      
      <div className="grid grid-cols-4 gap-2">
        {periods.map(period => (
          <button
            key={period}
            onClick={() => handlePeriodChange(period)}
            className={`
              px-4 py-2 rounded-lg text-sm font-medium transition-colors
              ${period === currentPeriod
                ? 'bg-waterpolo-blue text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }
            `}
            disabled={useGameStore.getState().isLoading}
          >
            {typeof period === 'number' ? period : period.slice(2)}
          </button>
        ))}
      </div>
      
      <div className="mt-3 text-center">
        <span className="text-lg font-medium text-gray-700">
          {formatPeriod(currentPeriod)}
        </span>
      </div>
    </div>
  )
}

export default PeriodSelector
