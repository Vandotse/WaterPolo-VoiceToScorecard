"""
Deterministic voice command parser using regex patterns
"""
import re
import uuid
from typing import Dict, Any, Optional
from .models import ParseResult, TeamColor, Period, GoalType, FoulType, AttemptType, SaveType, FoulSeverity, TimeoutKind

def parse_voice_command(text: str, current_period: Period) -> ParseResult:
    """
    Parse voice command text into structured event data
    
    Args:
        text: Raw voice command text
        current_period: Current game period
    
    Returns:
        ParseResult with intent, slots, normalized text, and confidence
    """
    # Normalize text
    normalized = normalize_text(text)
    
    # Try each pattern in order (first match wins)
    patterns = [
        parse_goal,
        parse_attempt,
        parse_save,
        parse_exclusion,
        parse_timeout,
        parse_sprint,
        parse_undo,
        parse_correct
    ]
    
    for pattern_func in patterns:
        result = pattern_func(normalized, current_period)
        if result:
            return result
    
    # No pattern matched
    return ParseResult(
        intent="unknown",
        slots={},
        normalized_text=normalized,
        confidence=0.0
    )

def normalize_text(text: str) -> str:
    """Normalize voice command text"""
    # Convert to lowercase and collapse spaces
    text = re.sub(r'\s+', ' ', text.lower().strip())
    
    # Map number words to digits
    number_map = {
        'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4',
        'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9',
        'ten': '10', 'eleven': '11', 'twelve': '12', 'thirteen': '13',
        'fourteen': '14', 'fifteen': '15', 'sixteen': '16', 'seventeen': '17',
        'eighteen': '18', 'nineteen': '19', 'twenty': '20'
    }
    
    for word, digit in number_map.items():
        text = text.replace(word, digit)
    
    # Map "oh" to 0
    text = text.replace('oh', '0')
    
    # Map team names
    text = text.replace('dark', 'blue')
    
    # Map periods
    period_map = {
        'first': '1', 'second': '2', 'third': '3', 'fourth': '4'
    }
    for word, digit in period_map.items():
        text = text.replace(word, digit)
    
    return text

def parse_goal(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse goal command"""
    pattern = r'^(white|blue)\s+(?:number\s+)?(\d{1,2})\s+(?:(penalty)\s+)?(?:(extra\s*man|power\s*play)\s+)?goal(?:\s+at\s+(\d{1,2}:\d{2}))?(?:\s*(1|2|3|4|ot))?(?:\s*,?\s*(?:assist|a)\s+(?:number\s+)?(\d{1,2}))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, scorer, penalty, extra_man, time, period_str, assist = match.groups()
    
    # Determine team
    team = "WHITE" if team_str == "white" else "BLUE"
    
    # Determine goal type
    if penalty:
        goal_type = "PENALTY"
    elif extra_man:
        goal_type = "EXTRAMAN"
    else:
        goal_type = "NATURAL"
    
    # Determine period
    period = parse_period(period_str, current_period)
    
    # Normalize time
    time = normalize_time(time) if time else ""
    
    return ParseResult(
        intent="goal",
        slots={
            "team": team,
            "scorer": int(scorer),
            "assist": int(assist) if assist else None,
            "period": period,
            "time": time,
            "type": goal_type
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_attempt(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse attempt command"""
    pattern = r'^(white|blue)\s+(?:number\s+)?(\d{1,2})\s+attempt(?:\s+at\s+(\d{1,2}:\d{2}))?(?:\s*(1|2|3|4|ot))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, shooter, time, period_str = match.groups()
    
    team = "WHITE" if team_str == "white" else "BLUE"
    period = parse_period(period_str, current_period)
    time = normalize_time(time) if time else ""
    
    return ParseResult(
        intent="attempt",
        slots={
            "team": team,
            "shooter": int(shooter),
            "period": period,
            "time": time,
            "type": "SHOT"
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_save(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse save command"""
    pattern = r'^(white|blue)\s+(?:(\d{1,2})\s+)?(?:goalie\s+)?(?:save|block)(?:\s+at\s+(\d{1,2}:\d{2}))?(?:\s*(1|2|3|4|ot))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, goalie_cap, time, period_str = match.groups()
    
    team = "WHITE" if team_str == "white" else "BLUE"
    period = parse_period(period_str, current_period)
    time = normalize_time(time) if time else ""
    
    return ParseResult(
        intent="save",
        slots={
            "team": team,
            "goalie_cap": int(goalie_cap) if goalie_cap else None,
            "period": period,
            "time": time,
            "type": "GOALIE_SAVE"
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_exclusion(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse exclusion/penalty foul command"""
    pattern = r'^(?:exclusion|e(?:1|2|3)?)\s+(?:on\s+)?(white|blue)\s+(?:number\s+)?(\d{1,2})(?:\s+at\s+(\d{1,2}:\d{2}))?(?:\s*(1|2|3|4|ot))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, player, time, period_str = match.groups()
    
    team = "WHITE" if team_str == "white" else "BLUE"
    period = parse_period(period_str, current_period)
    time = normalize_time(time) if time else ""
    
    # Determine severity
    severity = None
    if 'e1' in text:
        severity = "E1"
    elif 'e2' in text:
        severity = "E2"
    elif 'e3' in text:
        severity = "E3"
    
    return ParseResult(
        intent="foul",
        slots={
            "team": team,
            "player": int(player),
            "period": period,
            "time": time,
            "type": "EXCLUSION",
            "severity": severity
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_timeout(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse timeout command"""
    pattern = r'^(white|blue)\s+timeout(?:\s+(20\s*second|full))?(?:\s+at\s+(\d{1,2}:\d{2}))?(?:\s*(1|2|3|4|ot))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, timeout_kind, time, period_str = match.groups()
    
    team = "WHITE" if team_str == "white" else "BLUE"
    period = parse_period(period_str, current_period)
    time = normalize_time(time) if time else ""
    
    # Determine timeout kind
    kind = None
    if timeout_kind and "20" in timeout_kind:
        kind = "TWENTY"
    elif timeout_kind and "full" in timeout_kind:
        kind = "FULL"
    
    return ParseResult(
        intent="timeout",
        slots={
            "team": team,
            "period": period,
            "time": time,
            "kind": kind
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_sprint(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse sprint command"""
    pattern = r'^sprint\s+won\s+by\s+(white|blue)(?:\s*,?\s*(1|2|3|4))?$'
    
    match = re.match(pattern, text)
    if not match:
        return None
    
    team_str, period_str = match.groups()
    
    team = "WHITE" if team_str == "white" else "BLUE"
    period = int(period_str) if period_str else 1
    
    return ParseResult(
        intent="sprint",
        slots={
            "team": team,
            "period": period
        },
        normalized_text=text,
        confidence=0.9
    )

def parse_undo(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse undo command"""
    if text.strip() == "undo last":
        return ParseResult(
            intent="undo",
            slots={},
            normalized_text=text,
            confidence=0.95
        )
    return None

def parse_correct(text: str, current_period: Period) -> Optional[ParseResult]:
    """Parse correction command"""
    if text.startswith("correct:"):
        correction_text = text[8:].strip()
        return ParseResult(
            intent="correct",
            slots={"correction": correction_text},
            normalized_text=text,
            confidence=0.8
        )
    return None

def parse_period(period_str: Optional[str], current_period: Period) -> Period:
    """Parse period string to Period type"""
    if not period_str:
        return current_period
    
    if period_str == "ot":
        return "OT1"  # Default to OT1, could be enhanced to track multiple OTs
    
    try:
        period_num = int(period_str)
        if 1 <= period_num <= 4:
            return period_num
    except ValueError:
        pass
    
    return current_period

def normalize_time(time_str: str) -> str:
    """Normalize time string to M:SS format"""
    if not time_str:
        return ""
    
    # Remove any non-digit characters except colon
    time_str = re.sub(r'[^\d:]', '', time_str)
    
    # Handle different formats
    if ':' in time_str:
        parts = time_str.split(':')
        if len(parts) == 2:
            minutes, seconds = parts
            # Ensure seconds are 2 digits
            seconds = seconds.zfill(2)
            return f"{minutes}:{seconds}"
    
    # If no colon, assume it's seconds only
    if len(time_str) <= 2:
        return f"0:{time_str.zfill(2)}"
    
    return time_str
