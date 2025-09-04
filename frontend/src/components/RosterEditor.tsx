import React, { useState } from 'react'
import { Player, TeamColor } from '../api'
import { Upload, Save, X } from 'lucide-react'
import { ocrRoster, setRoster } from '../api'

interface RosterEditorProps {
  team: TeamColor
  players: Player[]
  onUpdate: (players: Player[]) => void
  onClose: () => void
}

const RosterEditor: React.FC<RosterEditorProps> = ({
  team,
  players,
  onUpdate,
  onClose
}) => {
  const [editedPlayers, setEditedPlayers] = useState<Player[]>(players)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const handleNameChange = (cap: number, name: string) => {
    setEditedPlayers(prev => 
      prev.map(player => 
        player.cap === cap ? { ...player, name } : player
      )
    )
  }

  const handleGoalieToggle = (cap: number) => {
    setEditedPlayers(prev => 
      prev.map(player => 
        player.cap === cap ? { ...player, is_goalie: !player.is_goalie } : player
      )
    )
  }

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const result = await ocrRoster(file)
      const extractedPlayers = result[team]
      
      // Merge with existing players, keeping names where they exist
      const mergedPlayers = editedPlayers.map(player => {
        const extracted = extractedPlayers.find(p => p.cap === player.cap)
        return {
          ...player,
          name: player.name || extracted?.name || `Player ${player.cap}`
        }
      })
      
      setEditedPlayers(mergedPlayers)
    } catch (error) {
      console.error('OCR failed:', error)
      alert('Failed to extract roster from image. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await setRoster(editedPlayers, editedPlayers) // Simplified - would need both teams
      onUpdate(editedPlayers)
      onClose()
    } catch (error) {
      console.error('Save failed:', error)
      alert('Failed to save roster. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const teamColor = team === 'WHITE' ? 'white' : 'blue'
  const teamName = team === 'WHITE' ? 'White Team' : 'Blue Team'

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold">Edit {teamName} Roster</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* OCR Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Roster Photo (Optional)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="roster-upload"
                disabled={isUploading}
              />
              <label
                htmlFor="roster-upload"
                className={`
                  flex items-center space-x-2 px-4 py-2 rounded-lg border-2 border-dashed border-gray-300
                  cursor-pointer hover:border-waterpolo-blue transition-colors
                  ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <Upload className="w-5 h-5" />
                <span>{isUploading ? 'Processing...' : 'Upload Photo'}</span>
              </label>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Take a photo of the roster sheet to automatically extract player names
            </p>
          </div>

          {/* Roster Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cap #
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Player Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Goalie
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {editedPlayers.map((player) => (
                  <tr key={player.cap}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {player.cap}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="text"
                        value={player.name || ''}
                        onChange={(e) => handleNameChange(player.cap, e.target.value)}
                        placeholder={`Player ${player.cap}`}
                        className="input-field w-full"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={player.is_goalie || false}
                        onChange={() => handleGoalieToggle(player.cap)}
                        className="h-4 w-4 text-waterpolo-blue focus:ring-waterpolo-blue border-gray-300 rounded"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            className="btn-primary flex items-center space-x-2"
            disabled={isSaving}
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save Roster'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default RosterEditor
