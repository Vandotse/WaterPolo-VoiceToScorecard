import React, { useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { exportPDF } from '../api'
import { useGameStore } from '../store'

const ExportButton: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false)
  const { gameState, setError } = useGameStore()

  const handleExport = async () => {
    if (!gameState) {
      setError('No game data to export')
      return
    }

    setIsExporting(true)
    setError(null)

    try {
      const pdfBlob = await exportPDF()
      
      // Create download link
      const url = window.URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = url
      
      // Generate filename with timestamp
      const now = new Date()
      const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-')
      const whiteTeam = gameState.meta.team_white_name || 'White'
      const blueTeam = gameState.meta.team_blue_name || 'Blue'
      
      link.download = `waterpolo_${whiteTeam}_vs_${blueTeam}_${timestamp}.pdf`
      
      // Trigger download
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // Clean up
      window.URL.revokeObjectURL(url)
      
    } catch (error) {
      console.error('Export failed:', error)
      setError('Failed to export PDF. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const hasGameData = gameState && (
    gameState.goals.length > 0 ||
    gameState.attempts.length > 0 ||
    gameState.saves.length > 0 ||
    gameState.fouls.length > 0 ||
    gameState.timeouts.length > 0 ||
    gameState.sprints.length > 0
  )

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Export</h3>
      
      <div className="space-y-4">
        <button
          onClick={handleExport}
          disabled={!hasGameData || isExporting}
          className={`
            w-full flex items-center justify-center space-x-2 p-4 rounded-lg font-medium
            transition-colors
            ${hasGameData && !isExporting
              ? 'bg-waterpolo-blue text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          {isExporting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Exporting...</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Export PDF</span>
            </>
          )}
        </button>

        {!hasGameData && (
          <p className="text-sm text-gray-500 text-center">
            No game data to export yet
          </p>
        )}

        <div className="text-sm text-gray-600">
          <p className="font-medium mb-2">Export includes:</p>
          <ul className="space-y-1 text-xs">
            <li>• Complete NCAA scoresheet with all events</li>
            <li>• Goals, attempts, saves, and fouls</li>
            <li>• Period-by-period breakdown</li>
            <li>• Team rosters and game metadata</li>
            <li>• Print-ready format</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default ExportButton
