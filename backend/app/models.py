from pydantic import BaseModel
from typing import List, Optional, Literal, Union
from enum import Enum

# Type definitions
TeamColor = Literal["WHITE", "BLUE"]
Period = Union[Literal[1, 2, 3, 4], Literal["OT1", "OT2", "OT3"]]
GoalType = Literal["NATURAL", "EXTRAMAN", "PENALTY"]
FoulType = Literal["EXCLUSION", "PENALTY_FOUL"]
AttemptType = Literal["SHOT", "5M", "EXTRAMAN"]
SaveType = Literal["GOALIE_SAVE"]
FoulSeverity = Literal["E1", "E2", "E3"]
TimeoutKind = Literal["FULL", "TWENTY"]

class Player(BaseModel):
    cap: int
    name: Optional[str] = None
    is_goalie: bool = False

class Goal(BaseModel):
    id: str
    team: TeamColor
    scorer: int
    assist: Optional[int] = None
    period: Period
    time: str
    type: GoalType

class Attempt(BaseModel):
    id: str
    team: TeamColor
    shooter: int
    period: Period
    time: str
    type: AttemptType

class Save(BaseModel):
    id: str
    team: TeamColor
    goalie_cap: Optional[int] = None
    period: Period
    time: str
    type: SaveType

class Foul(BaseModel):
    id: str
    team: TeamColor
    player: int
    period: Period
    time: str
    type: FoulType
    severity: Optional[FoulSeverity] = None

class Timeout(BaseModel):
    id: str
    team: TeamColor
    period: Period
    time: str
    kind: Optional[TimeoutKind] = None

class Sprint(BaseModel):
    period: Literal[1, 2, 3, 4]
    winner: TeamColor

class GameMeta(BaseModel):
    period: Period = 1
    date: Optional[str] = None
    start_time: Optional[str] = None
    location: Optional[str] = None
    game_no: Optional[str] = None
    team_white_name: Optional[str] = None
    team_blue_name: Optional[str] = None
    ref1: Optional[str] = None
    ref2: Optional[str] = None

class GameState(BaseModel):
    meta: GameMeta
    teams: dict[TeamColor, List[Player]]
    active_goalie: dict[TeamColor, int]
    goals: List[Goal]
    attempts: List[Attempt]
    saves: List[Save]
    fouls: List[Foul]
    timeouts: List[Timeout]
    sprints: List[Sprint]
    history: List[dict]

# API Request/Response models
class TranscribeRequest(BaseModel):
    text: str
    confidence: float

class ParseRequest(BaseModel):
    text: str
    current_period: Period

class EventRequest(BaseModel):
    intent: str
    slots: dict

class PeriodRequest(BaseModel):
    period: Period

class RosterRequest(BaseModel):
    white_roster: List[Player]
    blue_roster: List[Player]

class GoalieRequest(BaseModel):
    team: TeamColor
    cap: int

class ParseResult(BaseModel):
    intent: str
    slots: dict
    normalized_text: str
    confidence: float

class OCRResult(BaseModel):
    WHITE: List[Player]
    BLUE: List[Player]
