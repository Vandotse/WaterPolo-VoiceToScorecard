"""
Game state management and persistence
"""
import json
import uuid
from typing import Dict, Any, List, Optional
from datetime import datetime
from .models import (
    GameState, GameMeta, Player, Goal, Attempt, Save, Foul, Timeout, Sprint,
    TeamColor, Period, GoalType, FoulType, AttemptType, SaveType, FoulSeverity, TimeoutKind
)
from .settings import settings

class GameStateManager:
    def __init__(self):
        self.state = self._create_initial_state()
        self._load_state()
    
    def _create_initial_state(self) -> GameState:
        """Create initial game state"""
        return GameState(
            meta=GameMeta(),
            teams={
                "WHITE": [Player(cap=i, name=f"Player {i}") for i in range(1, 21)],
                "BLUE": [Player(cap=i, name=f"Player {i}") for i in range(1, 21)]
            },
            active_goalie={"WHITE": 1, "BLUE": 1},
            goals=[],
            attempts=[],
            saves=[],
            fouls=[],
            timeouts=[],
            sprints=[],
            history=[]
        )
    
    def _load_state(self):
        """Load game state from file if it exists"""
        try:
            if os.path.exists(settings.game_state_file):
                with open(settings.game_state_file, 'r') as f:
                    data = json.load(f)
                    self.state = GameState(**data)
        except Exception as e:
            print(f"Failed to load game state: {e}")
            # Keep initial state
    
    def _save_state(self):
        """Save current game state to file"""
        try:
            with open(settings.game_state_file, 'w') as f:
                json.dump(self.state.dict(), f, indent=2)
        except Exception as e:
            print(f"Failed to save game state: {e}")
    
    def get_state(self) -> GameState:
        """Get current game state"""
        return self.state
    
    def add_event(self, intent: str, slots: Dict[str, Any]) -> GameState:
        """Add a new event to the game state"""
        event_id = str(uuid.uuid4())
        timestamp = datetime.now().isoformat()
        
        # Create history entry
        history_entry = {
            "id": event_id,
            "kind": intent,
            "payload": slots,
            "timestamp": timestamp
        }
        
        # Add event based on intent
        if intent == "goal":
            goal = Goal(
                id=event_id,
                team=slots["team"],
                scorer=slots["scorer"],
                assist=slots.get("assist"),
                period=slots["period"],
                time=slots["time"],
                type=slots["type"]
            )
            self.state.goals.append(goal)
            
        elif intent == "attempt":
            attempt = Attempt(
                id=event_id,
                team=slots["team"],
                shooter=slots["shooter"],
                period=slots["period"],
                time=slots["time"],
                type=slots["type"]
            )
            self.state.attempts.append(attempt)
            
        elif intent == "save":
            save = Save(
                id=event_id,
                team=slots["team"],
                goalie_cap=slots.get("goalie_cap"),
                period=slots["period"],
                time=slots["time"],
                type=slots["type"]
            )
            self.state.saves.append(save)
            
        elif intent == "foul":
            foul = Foul(
                id=event_id,
                team=slots["team"],
                player=slots["player"],
                period=slots["period"],
                time=slots["time"],
                type=slots["type"],
                severity=slots.get("severity")
            )
            self.state.fouls.append(foul)
            
        elif intent == "timeout":
            timeout = Timeout(
                id=event_id,
                team=slots["team"],
                period=slots["period"],
                time=slots["time"],
                kind=slots.get("kind")
            )
            self.state.timeouts.append(timeout)
            
        elif intent == "sprint":
            sprint = Sprint(
                period=slots["period"],
                winner=slots["team"]
            )
            # Remove existing sprint for this period if any
            self.state.sprints = [s for s in self.state.sprints if s.period != slots["period"]]
            self.state.sprints.append(sprint)
        
        # Add to history
        self.state.history.append(history_entry)
        
        # Save state
        self._save_state()
        
        return self.state
    
    def undo_last_event(self) -> GameState:
        """Undo the last event"""
        if not self.state.history:
            return self.state
        
        # Get last event
        last_event = self.state.history.pop()
        event_id = last_event["id"]
        intent = last_event["kind"]
        
        # Remove from appropriate list
        if intent == "goal":
            self.state.goals = [g for g in self.state.goals if g.id != event_id]
        elif intent == "attempt":
            self.state.attempts = [a for a in self.state.attempts if a.id != event_id]
        elif intent == "save":
            self.state.saves = [s for s in self.state.saves if s.id != event_id]
        elif intent == "foul":
            self.state.fouls = [f for f in self.state.fouls if f.id != event_id]
        elif intent == "timeout":
            self.state.timeouts = [t for t in self.state.timeouts if t.id != event_id]
        elif intent == "sprint":
            # For sprints, we need to remove the last sprint for that period
            slots = last_event["payload"]
            period = slots["period"]
            self.state.sprints = [s for s in self.state.sprints if s.period != period]
        
        # Save state
        self._save_state()
        
        return self.state
    
    def set_period(self, period: Period) -> GameState:
        """Set current period"""
        self.state.meta.period = period
        self._save_state()
        return self.state
    
    def set_roster(self, white_roster: List[Player], blue_roster: List[Player]) -> GameState:
        """Set team rosters"""
        self.state.teams["WHITE"] = white_roster
        self.state.teams["BLUE"] = blue_roster
        self._save_state()
        return self.state
    
    def set_goalie(self, team: TeamColor, cap: int) -> GameState:
        """Set active goalie for a team"""
        self.state.active_goalie[team] = cap
        self._save_state()
        return self.state
    
    def update_meta(self, **kwargs) -> GameState:
        """Update game metadata"""
        for key, value in kwargs.items():
            if hasattr(self.state.meta, key):
                setattr(self.state.meta, key, value)
        self._save_state()
        return self.state
    
    def get_score(self) -> Dict[TeamColor, int]:
        """Get current score for both teams"""
        white_goals = len([g for g in self.state.goals if g.team == "WHITE"])
        blue_goals = len([g for g in self.state.goals if g.team == "BLUE"])
        return {"WHITE": white_goals, "BLUE": blue_goals}
    
    def get_goals_by_period(self) -> Dict[TeamColor, Dict[Period, int]]:
        """Get goals by team and period"""
        result = {
            "WHITE": {1: 0, 2: 0, 3: 0, 4: 0, "OT1": 0, "OT2": 0, "OT3": 0},
            "BLUE": {1: 0, 2: 0, 3: 0, 4: 0, "OT1": 0, "OT2": 0, "OT3": 0}
        }
        
        for goal in self.state.goals:
            result[goal.team][goal.period] += 1
        
        return result
    
    def get_attempts_by_player(self) -> Dict[TeamColor, Dict[int, int]]:
        """Get total attempts by player"""
        result = {
            "WHITE": {i: 0 for i in range(1, 21)},
            "BLUE": {i: 0 for i in range(1, 21)}
        }
        
        for attempt in self.state.attempts:
            result[attempt.team][attempt.shooter] += 1
        
        return result
    
    def get_saves_by_goalie(self) -> Dict[TeamColor, Dict[int, int]]:
        """Get total saves by goalie"""
        result = {
            "WHITE": {i: 0 for i in range(1, 21)},
            "BLUE": {i: 0 for i in range(1, 21)}
        }
        
        for save in self.state.saves:
            goalie_cap = save.goalie_cap or self.state.active_goalie[save.team]
            result[save.team][goalie_cap] += 1
        
        return result
    
    def get_fouls_by_player(self) -> Dict[TeamColor, Dict[int, List[FoulSeverity]]]:
        """Get fouls by player"""
        result = {
            "WHITE": {i: [] for i in range(1, 21)},
            "BLUE": {i: [] for i in range(1, 21)}
        }
        
        for foul in self.state.fouls:
            if foul.severity:
                result[foul.team][foul.player].append(foul.severity)
        
        return result

# Global game state manager instance
game_state_manager = GameStateManager()
