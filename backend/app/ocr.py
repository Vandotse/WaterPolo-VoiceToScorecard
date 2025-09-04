"""
OCR module for roster extraction using pytesseract and OpenCV
"""
import cv2
import pytesseract
import re
from typing import List, Dict, Any
from .models import Player, OCRResult

async def extract_roster_from_image(image_path: str) -> OCRResult:
    """
    Extract roster from uploaded image using OCR
    
    Args:
        image_path: Path to the uploaded image file
    
    Returns:
        OCRResult with extracted rosters for both teams
    """
    try:
        # Load image
        image = cv2.imread(image_path)
        if image is None:
            raise Exception("Could not load image")
        
        # Preprocess image
        processed_image = preprocess_image(image)
        
        # Extract text using tesseract
        text = pytesseract.image_to_string(processed_image, config='--psm 6')
        
        # Parse roster from text
        roster = parse_roster_text(text)
        
        return OCRResult(**roster)
        
    except Exception as e:
        raise Exception(f"OCR extraction failed: {str(e)}")

def preprocess_image(image):
    """Preprocess image for better OCR results"""
    # Convert to grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Apply threshold to get binary image
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    
    # Apply morphological operations to clean up
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 2))
    cleaned = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel)
    
    return cleaned

def parse_roster_text(text: str) -> Dict[str, List[Player]]:
    """Parse roster text to extract player information"""
    lines = text.split('\n')
    
    # Initialize rosters
    white_roster = []
    blue_roster = []
    
    # Patterns to match player entries
    patterns = [
        r'(\d{1,2})\s*[-–—]\s*([A-Za-z\s]+)',  # "3 - Smith" or "3—Smith"
        r'(\d{1,2})\s+([A-Za-z\s]+)',          # "3 Smith"
        r'#(\d{1,2})\s+([A-Za-z\s]+)',         # "#3 Smith"
        r'(\d{1,2})\s*:\s*([A-Za-z\s]+)',      # "3: Smith"
    ]
    
    current_team = None
    
    for line in lines:
        line = line.strip()
        if not line:
            continue
        
        # Check for team indicators
        if any(word in line.lower() for word in ['white', 'home', 'team a']):
            current_team = 'WHITE'
            continue
        elif any(word in line.lower() for word in ['blue', 'dark', 'away', 'team b']):
            current_team = 'BLUE'
            continue
        
        # Try to match player patterns
        for pattern in patterns:
            match = re.search(pattern, line)
            if match:
                cap_num = int(match.group(1))
                name = match.group(2).strip()
                
                # Validate cap number
                if 1 <= cap_num <= 20:
                    player = Player(cap=cap_num, name=name)
                    
                    if current_team == 'WHITE':
                        white_roster.append(player)
                    elif current_team == 'BLUE':
                        blue_roster.append(player)
                    else:
                        # If no team context, add to both (will be cleaned up in UI)
                        white_roster.append(player)
                        blue_roster.append(player)
                break
    
    # Fill in missing cap numbers
    white_roster = fill_missing_caps(white_roster)
    blue_roster = fill_missing_caps(blue_roster)
    
    return {
        "WHITE": white_roster,
        "BLUE": blue_roster
    }

def fill_missing_caps(roster: List[Player]) -> List[Player]:
    """Fill in missing cap numbers in roster"""
    existing_caps = {player.cap for player in roster}
    missing_caps = set(range(1, 21)) - existing_caps
    
    # Add missing caps with default names
    for cap in missing_caps:
        roster.append(Player(cap=cap, name=f"Player {cap}"))
    
    # Sort by cap number
    roster.sort(key=lambda p: p.cap)
    
    return roster
