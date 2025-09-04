import React, { useState, useRef, useCallback } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { transcribeAudio } from '../api'

interface PushToTalkProps {
  onTranscription: (text: string, confidence: number) => void
  disabled?: boolean
}

const PushToTalk: React.FC<PushToTalkProps> = ({ onTranscription, disabled = false }) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })
      
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }
      
      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' })
        
        setIsProcessing(true)
        try {
          const result = await transcribeAudio(audioFile)
          onTranscription(result.text, result.confidence)
        } catch (error) {
          console.error('Transcription failed:', error)
          onTranscription('', 0)
        } finally {
          setIsProcessing(false)
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop())
      }
      
      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Failed to start recording:', error)
    }
  }, [onTranscription])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }, [isRecording])

  const handleMouseDown = () => {
    if (!disabled && !isProcessing) {
      startRecording()
    }
  }

  const handleMouseUp = () => {
    if (isRecording) {
      stopRecording()
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.code === 'Space' && !disabled && !isProcessing) {
      event.preventDefault()
      startRecording()
    }
  }

  const handleKeyUp = (event: React.KeyboardEvent) => {
    if (event.code === 'Space' && isRecording) {
      event.preventDefault()
      stopRecording()
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <button
        className={`
          relative w-24 h-24 rounded-full flex items-center justify-center
          transition-all duration-200 transform
          ${isRecording 
            ? 'bg-red-500 scale-110 shadow-lg' 
            : 'bg-waterpolo-blue hover:bg-blue-700'
          }
          ${disabled || isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${isProcessing ? 'animate-pulse' : ''}
        `}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        tabIndex={0}
        disabled={disabled || isProcessing}
      >
        {isProcessing ? (
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            {isRecording ? (
              <MicOff className="w-8 h-8 text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}
          </>
        )}
      </button>
      
      <div className="text-center">
        <p className="text-sm text-gray-600">
          {isProcessing 
            ? 'Processing...' 
            : isRecording 
              ? 'Recording...' 
              : 'Hold to talk'
          }
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Or press and hold Space
        </p>
      </div>
    </div>
  )
}

export default PushToTalk
