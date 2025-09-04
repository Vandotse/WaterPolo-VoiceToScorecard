import React from 'react'
import { useGameStore } from '../store'
import { TeamColor, Period } from '../api'

const TopGridView: React.FC = () => {
  const { gameState, getAttemptsByPlayer, getSavesByGoalie, getFoulsByPlayer } = useGameStore()

  if (!gameState) {
    return (
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">NCAA Top Grid</h3>
        <p className="text-center text-gray-600">No game data available</p>
      </div>
    )
  }

  const attemptsByPlayer = getAttemptsByPlayer()
  const savesByGoalie = getSavesByGoalie()
  const foulsByPlayer = getFoulsByPlayer()

  const formatPeriod = (period: Period): string => {
    if (typeof period === 'number') {
      return `P${period}`
    } else {
      return period
    }
  }

  const getGoalsByPlayerPeriod = (team: TeamColor, playerCap: number, period: Period): number => {
    return gameState.goals.filter(
      goal => goal.team === team && goal.scorer === playerCap && goal.period === period
    ).length
  }

  const getSavesByPlayerPeriod = (team: TeamColor, playerCap: number, period: Period): number => {
    return gameState.saves.filter(
      save => {
        const goalieCap = save.goalie_cap || gameState.active_goalie[save.team]
        return save.team === team && goalieCap === playerCap && save.period === period
      }
    ).length
  }

  const renderTeamGrid = (team: TeamColor) => {
    const teamName = team === 'WHITE' ? 'White Team' : 'Blue Team'
    const teamColor = team === 'WHITE' ? 'white' : 'blue'
    
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-center">{teamName}</h3>
        
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2 font-medium">#</th>
                <th className="text-left p-2 font-medium">Name</th>
                <th className="text-center p-2 font-medium">ATT</th>
                {[1, 2, 3, 4, 'OT1', 'OT2', 'OT3'].map(period => (
                  <th key={period} className="text-center p-2 font-medium">
                    {formatPeriod(period)}
                  </th>
                ))}
                <th className="text-center p-2 font-medium">E1</th>
                <th className="text-center p-2 font-medium">E2</th>
                <th className="text-center p-2 font-medium">E3</th>
              </tr>
            </thead>
            <tbody>
              {gameState.teams[team].map((player) => (
                <tr key={player.cap} className="border-b hover:bg-gray-50">
                  <td className="p-2 font-medium">{player.cap}</td>
                  <td className="p-2">
                    <div className="flex items-center space-x-2">
                      <span>{player.name || `Player ${player.cap}`}</span>
                      {player.is_goalie && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">
                          G
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-2 text-center">
                    {player.is_goalie 
                      ? savesByGoalie[team][player.cap] || 0
                      : attemptsByPlayer[team][player.cap] || 0
                    }
                  </td>
                  {[1, 2, 3, 4, 'OT1', 'OT2', 'OT3'].map(period => (
                    <td key={period} className="p-2 text-center">
                      {player.is_goalie 
                        ? getSavesByPlayerPeriod(team, player.cap, period)
                        : getGoalsByPlayerPeriod(team, player.cap, period)
                      }
                    </td>
                  ))}
                  <td className="p-2 text-center">
                    {foulsByPlayer[team][player.cap].includes('E1') ? 'X' : ''}
                  </td>
                  <td className="p-2 text-center">
                    {foulsByPlayer[team][player.cap].includes('E2') ? 'X' : ''}
                  </td>
                  <td className="p-2 text-center">
                    {foulsByPlayer[team][player.cap].includes('E3') ? 'X' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">NCAA Top Grid</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderTeamGrid('WHITE')}
        {renderTeamGrid('BLUE')}
      </div>
      
      <div className="mt-4 text-xs text-gray-500">
        <p><strong>ATT:</strong> Attempts for field players, Saves for goalies</p>
        <p><strong>Period columns:</strong> Goals for field players, Saves for goalies</p>
        <p><strong>E1/E2/E3:</strong> Exclusion fouls</p>
      </div>
    </div>
  )
}

export default TopGridView
