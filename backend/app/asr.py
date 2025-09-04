"""
Audio Speech Recognition module using faster-whisper
"""
import subprocess
import tempfile
import os
from typing import Dict, Any
from faster_whisper import WhisperModel
from .settings import settings

# Initialize Whisper model
model = WhisperModel(settings.whisper_model, device=settings.whisper_device)

async def transcribe_audio(audio_file_path: str) -> Dict[str, Any]:
    """
    Transcribe audio file to text using faster-whisper
    
    Args:
        audio_file_path: Path to the audio file (webm format)
    
    Returns:
        Dict with 'text' and 'confidence' keys
    """
    try:
        # Convert webm to wav using ffmpeg
        wav_path = convert_webm_to_wav(audio_file_path)
        
        # Transcribe using faster-whisper
        segments, info = model.transcribe(wav_path, beam_size=5)
        
        # Combine all segments
        full_text = ""
        total_confidence = 0
        segment_count = 0
        
        for segment in segments:
            full_text += segment.text
            total_confidence += segment.avg_logprob
            segment_count += 1
        
        # Calculate average confidence
        avg_confidence = total_confidence / segment_count if segment_count > 0 else 0
        
        # Clean up temporary wav file
        if os.path.exists(wav_path):
            os.remove(wav_path)
        
        return {
            "text": full_text.strip(),
            "confidence": avg_confidence
        }
        
    except Exception as e:
        raise Exception(f"Transcription failed: {str(e)}")

def convert_webm_to_wav(input_path: str) -> str:
    """
    Convert webm audio file to wav format using ffmpeg
    
    Args:
        input_path: Path to input webm file
    
    Returns:
        Path to converted wav file
    """
    # Create temporary wav file
    temp_fd, temp_path = tempfile.mkstemp(suffix='.wav')
    os.close(temp_fd)
    
    # Convert using ffmpeg
    cmd = [
        'ffmpeg',
        '-i', input_path,
        '-ar', '16000',  # 16kHz sample rate
        '-ac', '1',      # mono
        '-y',            # overwrite output file
        temp_path
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, check=True)
        return temp_path
    except subprocess.CalledProcessError as e:
        # Clean up temp file on error
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise Exception(f"FFmpeg conversion failed: {e.stderr}")
    except FileNotFoundError:
        raise Exception("FFmpeg not found. Please install ffmpeg and ensure it's in your PATH.")
