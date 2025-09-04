import React from 'react'
import { useGameStore } from '../store'
import { TeamColor, Period } from '../api'

const Scoreboard: React.FC = () => {
  const { gameState, getScore, getGoalsByPeriod } = useGameStore()
  
  if (!gameState) {
    return (
      <div className="card">
        <h2 className="text-xl font-bold text-center">Scoreboard</h2>
        <p className="text-center text-gray-600">No game data available</p>
      </div>
    )
  }

  const score = getScore()
  const goalsByPeriod = getGoalsByPeriod()
  const currentPeriod = gameState.meta.period

  const formatTeamName = (team: TeamColor): string => {
    if (team === 'WHITE') {
      return gameState.meta.team_white_name || 'White Team'
    } else {
      return gameState.meta.team_blue_name || 'Blue Team'
    }
  }

  const formatPeriod = (period: Period): string => {
    if (typeof period === 'number') {
      return `P${period}`
    } else {
      return period
    }
  }

  const getPeriodGoals = (team: TeamColor, period: Period): number => {
    return goalsByPeriod[team][period] || 0
  }

  return (
    <div className="card">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Scoreboard</h2>
        <div className="text-lg text-gray-600">
          {formatPeriod(currentPeriod)} • {gameState.meta.location || 'Location TBD'}
        </div>
      </div>

      {/* Main Score Display */}
      <div className="flex justify-center items-center space-x-8 mb-6">
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-800">
            {formatTeamName('WHITE')}
          </div>
          <div className="text-6xl font-bold text-waterpolo-blue">
            {score.WHITE}
          </div>
        </div>
        
        <div className="text-4xl font-bold text-gray-400">-</div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-800">
            {formatTeamName('BLUE')}
          </div>
          <div className="text-6xl font-bold text-waterpolo-blue">
            {score.BLUE}
          </div>
        </div>
      </div>

      {/* Period Breakdown */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <h3 className="font-semibold text-gray-700 text-center">
            {formatTeamName('WHITE')} by Period
          </h3>
          <div className="grid grid-cols-4 gap-2 text-sm">
            {[1, 2, 3, 4].map(period => (
              <div key={period} className="text-center">
                <div className="font-medium">P{period}</div>
                <div className={`text-lg font-bold ${
                  period === currentPeriod ? 'text-waterpolo-blue' : 'text-gray-600'
                }`}>
                  {getPeriodGoals('WHITE', period)}
                </div>
              </div>
            ))}
            {['OT1', 'OT2', 'OT3'].map(period => (
              <div key={period} className="text-center">
                <div className="font-medium text-xs">{period}</div>
                <div className={`text-lg font-bold ${
                  period === currentPeriod ? 'text-waterpolo-blue' : 'text-gray-600'
                }`}>
                  {getPeriodGoals('WHITE', period)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-semibold text-gray-700 text-center">
            {formatTeamName('BLUE')} by Period
          </h3>
          <div className="grid grid-cols-4 gap-2 text-sm">
            {[1, 2, 3, 4].map(period => (
              <div key={period} className="text-center">
                <div className="font-medium">P{period}</div>
                <div className={`text-lg font-bold ${
                  period === currentPeriod ? 'text-waterpolo-blue' : 'text-gray-600'
                }`}>
                  {getPeriodGoals('BLUE', period)}
                </div>
              </div>
            ))}
            {['OT1', 'OT2', 'OT3'].map(period => (
              <div key={period} className="text-center">
                <div className="font-medium text-xs">{period}</div>
                <div className={`text-lg font-bold ${
                  period === currentPeriod ? 'text-waterpolo-blue' : 'text-gray-600'
                }`}>
                  {getPeriodGoals('BLUE', period)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Game Info */}
      {(gameState.meta.ref1 || gameState.meta.ref2 || gameState.meta.game_no) && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
            {gameState.meta.game_no && (
              <div className="text-center">
                <div className="font-medium">Game #</div>
                <div>{gameState.meta.game_no}</div>
              </div>
            )}
            {gameState.meta.ref1 && (
              <div className="text-center">
                <div className="font-medium">Ref 1</div>
                <div>{gameState.meta.ref1}</div>
              </div>
            )}
            {gameState.meta.ref2 && (
              <div className="text-center">
                <div className="font-medium">Ref 2</div>
                <div>{gameState.meta.ref2}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Scoreboard
