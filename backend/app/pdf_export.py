"""
PDF export module using PyMuPDF to stamp data onto NCAA scoresheet
"""
import fitz  # PyMuPDF
import json
import os
from typing import Dict, Any, List
from .models import GameState
from .settings import settings

async def export_game_to_pdf() -> str:
    """
    Export current game state as PDF with stamped data
    
    Returns:
        Path to the exported PDF file
    """
    try:
        # Load the blank NCAA scoresheet
        doc = fitz.open(settings.ncaa_blank_pdf)
        page = doc[0]  # First page
        
        # Load coordinates configuration
        coords = load_coordinates()
        
        # Get current game state
        from .state import game_state_manager
        game_state = game_state_manager.get_state()
        
        # Stamp all data onto the PDF
        stamp_metadata(page, game_state, coords)
        stamp_rosters(page, game_state, coords)
        stamp_goals(page, game_state, coords)
        stamp_attempts(page, game_state, coords)
        stamp_saves(page, game_state, coords)
        stamp_fouls(page, game_state, coords)
        stamp_timeouts(page, game_state, coords)
        stamp_sprints(page, game_state, coords)
        stamp_remarks(page, game_state, coords)
        stamp_totals(page, game_state, coords)
        
        # Save the stamped PDF
        output_path = "waterpolo_scoresheet_exported.pdf"
        doc.save(output_path)
        doc.close()
        
        return output_path
        
    except Exception as e:
        raise Exception(f"PDF export failed: {str(e)}")

def load_coordinates() -> Dict[str, Any]:
    """Load coordinates configuration from JSON file"""
    try:
        with open(settings.coords_config, 'r') as f:
            return json.load(f)
    except Exception as e:
        # Return default coordinates if file doesn't exist
        return get_default_coordinates()

def get_default_coordinates() -> Dict[str, Any]:
    """Get default coordinates configuration"""
    return {
        "page": {"w": 792, "h": 612, "orientation": "landscape"},
        "leftGrid": {
            "origin": [60, 110],
            "rowHeight": 16,
            "nameColX": 60,
            "attColX": 220,
            "periodColsX": {"1": 260, "2": 290, "3": 320, "4": 350, "OT1": 380, "OT2": 410, "OT3": 440},
            "foulsBoxesX": [470, 485, 500],
            "noteColX": 530,
            "rowsCaps": list(range(1, 21))
        },
        "rightGrid": {
            "origin": [400, 110],
            "rowHeight": 16,
            "nameColX": 400,
            "attColX": 560,
            "periodColsX": {"1": 600, "2": 630, "3": 660, "4": 690, "OT1": 720, "OT2": 750, "OT3": 780},
            "foulsBoxesX": [810, 825, 840],
            "noteColX": 870,
            "rowsCaps": list(range(1, 21))
        },
        "timeouts": {
            "white": [140, 420],
            "blue": [620, 420]
        },
        "sprints": {
            "period1": [380, 150],
            "period2": [380, 170],
            "period3": [380, 190],
            "period4": [380, 210]
        },
        "remarks": {
            "whiteOrigin": [60, 455],
            "lineHeight": 12,
            "lines": 20,
            "blueOrigin": [400, 455],
            "lineHeight": 12,
            "lines": 20
        },
        "totals": {
            "white": [140, 585],
            "blue": [620, 585],
            "resultWB": [380, 585]
        }
    }

def stamp_metadata(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp game metadata (team names, refs, location, etc.)"""
    # This would stamp team names, referee names, location, game number
    # Implementation depends on specific coordinates for these fields
    pass

def stamp_rosters(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp player names in the roster sections"""
    # Stamp WHITE team roster
    white_grid = coords["leftGrid"]
    for i, player in enumerate(game_state.teams["WHITE"]):
        y_pos = white_grid["origin"][1] + (i * white_grid["rowHeight"])
        if player.name:
            page.insert_text(
                (white_grid["nameColX"], y_pos),
                player.name,
                fontsize=10,
                color=(0, 0, 0)
            )
    
    # Stamp BLUE team roster
    blue_grid = coords["rightGrid"]
    for i, player in enumerate(game_state.teams["BLUE"]):
        y_pos = blue_grid["origin"][1] + (i * blue_grid["rowHeight"])
        if player.name:
            page.insert_text(
                (blue_grid["nameColX"], y_pos),
                player.name,
                fontsize=10,
                color=(0, 0, 0)
            )

def stamp_goals(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp goals in the appropriate period columns"""
    # Group goals by team and period
    goals_by_team_period = {}
    for goal in game_state.goals:
        key = (goal.team, goal.period)
        if key not in goals_by_team_period:
            goals_by_team_period[key] = 0
        goals_by_team_period[key] += 1
    
    # Stamp goal marks
    for (team, period), count in goals_by_team_period.items():
        grid = coords["leftGrid"] if team == "WHITE" else coords["rightGrid"]
        
        # Find the scorer's row (simplified - would need to track which player scored)
        # For now, just mark in the first row
        y_pos = grid["origin"][1]
        x_pos = grid["periodColsX"][str(period)]
        
        # Stamp goal mark
        for _ in range(count):
            page.insert_text(
                (x_pos, y_pos),
                "•",
                fontsize=12,
                color=(0, 0, 0)
            )

def stamp_attempts(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp attempt counts in the ATT column"""
    # Count attempts by player
    attempts_by_player = {}
    for attempt in game_state.attempts:
        key = (attempt.team, attempt.shooter)
        if key not in attempts_by_player:
            attempts_by_player[key] = 0
        attempts_by_player[key] += 1
    
    # Stamp attempt counts
    for (team, player_cap), count in attempts_by_player.items():
        grid = coords["leftGrid"] if team == "WHITE" else coords["rightGrid"]
        
        # Find player's row
        player_index = player_cap - 1
        y_pos = grid["origin"][1] + (player_index * grid["rowHeight"])
        x_pos = grid["attColX"]
        
        # Stamp attempt count
        page.insert_text(
            (x_pos, y_pos),
            str(count),
            fontsize=10,
            color=(0, 0, 0)
        )

def stamp_saves(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp save counts for goalies"""
    # Count saves by goalie
    saves_by_goalie = {}
    for save in game_state.saves:
        goalie_cap = save.goalie_cap or game_state.active_goalie[save.team]
        key = (save.team, goalie_cap)
        if key not in saves_by_goalie:
            saves_by_goalie[key] = 0
        saves_by_goalie[key] += 1
    
    # Stamp save counts
    for (team, goalie_cap), count in saves_by_goalie.items():
        grid = coords["leftGrid"] if team == "WHITE" else coords["rightGrid"]
        
        # Find goalie's row
        goalie_index = goalie_cap - 1
        y_pos = grid["origin"][1] + (goalie_index * grid["rowHeight"])
        x_pos = grid["attColX"]  # Use ATT column for goalie saves
        
        # Stamp save count
        page.insert_text(
            (x_pos, y_pos),
            str(count),
            fontsize=10,
            color=(0, 0, 0)
        )

def stamp_fouls(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp foul marks in E1/E2/E3 boxes"""
    for foul in game_state.fouls:
        if foul.severity:
            grid = coords["leftGrid"] if foul.team == "WHITE" else coords["rightGrid"]
            
            # Find player's row
            player_index = foul.player - 1
            y_pos = grid["origin"][1] + (player_index * grid["rowHeight"])
            
            # Determine which foul box to mark
            if foul.severity == "E1":
                x_pos = grid["foulsBoxesX"][0]
            elif foul.severity == "E2":
                x_pos = grid["foulsBoxesX"][1]
            elif foul.severity == "E3":
                x_pos = grid["foulsBoxesX"][2]
            else:
                continue
            
            # Stamp foul mark
            page.insert_text(
                (x_pos, y_pos),
                "X",
                fontsize=10,
                color=(0, 0, 0)
            )

def stamp_timeouts(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp timeout marks"""
    for timeout in game_state.timeouts:
        if timeout.team == "WHITE":
            x_pos, y_pos = coords["timeouts"]["white"]
        else:
            x_pos, y_pos = coords["timeouts"]["blue"]
        
        # Stamp timeout mark
        page.insert_text(
            (x_pos, y_pos),
            "X",
            fontsize=12,
            color=(0, 0, 0)
        )

def stamp_sprints(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp sprint winners"""
    for sprint in game_state.sprints:
        period_key = f"period{sprint.period}"
        if period_key in coords["sprints"]:
            x_pos, y_pos = coords["sprints"][period_key]
            
            # Stamp sprint winner
            winner_mark = "W" if sprint.winner == "WHITE" else "B"
            page.insert_text(
                (x_pos, y_pos),
                winner_mark,
                fontsize=12,
                color=(0, 0, 0)
            )

def stamp_remarks(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp remarks for goals, fouls, and timeouts"""
    remarks_config = coords["remarks"]
    
    # Collect all events that need remarks
    events = []
    
    # Add goals
    for goal in game_state.goals:
        events.append({
            "time": goal.time,
            "period": goal.period,
            "team": goal.team,
            "text": f"G #{goal.scorer}" + (f" (A:{goal.assist})" if goal.assist else "")
        })
    
    # Add fouls
    for foul in game_state.fouls:
        events.append({
            "time": foul.time,
            "period": foul.period,
            "team": foul.team,
            "text": f"E #{foul.player}"
        })
    
    # Add timeouts
    for timeout in game_state.timeouts:
        events.append({
            "time": timeout.time,
            "period": timeout.period,
            "team": timeout.team,
            "text": "Timeout" + (f" ({timeout.kind})" if timeout.kind else "")
        })
    
    # Sort events by period and time
    events.sort(key=lambda e: (e["period"], e["time"]))
    
    # Stamp remarks
    for i, event in enumerate(events[:remarks_config["lines"]]):
        if event["team"] == "WHITE":
            x_pos, y_pos = remarks_config["whiteOrigin"]
        else:
            x_pos, y_pos = remarks_config["blueOrigin"]
        
        y_pos += i * remarks_config["lineHeight"]
        
        remark_text = f"{event['time']} P{event['period']} {event['team']} {event['text']}"
        page.insert_text(
            (x_pos, y_pos),
            remark_text,
            fontsize=9,
            color=(0, 0, 0)
        )

def stamp_totals(page, game_state: GameState, coords: Dict[str, Any]):
    """Stamp final totals"""
    # Calculate scores
    white_score = len([g for g in game_state.goals if g.team == "WHITE"])
    blue_score = len([g for g in game_state.goals if g.team == "BLUE"])
    
    # Stamp scores
    page.insert_text(
        coords["totals"]["white"],
        str(white_score),
        fontsize=14,
        color=(0, 0, 0)
    )
    
    page.insert_text(
        coords["totals"]["blue"],
        str(blue_score),
        fontsize=14,
        color=(0, 0, 0)
    )
    
    # Stamp result
    result_text = f"{white_score}-{blue_score}"
    page.insert_text(
        coords["totals"]["resultWB"],
        result_text,
        fontsize=14,
        color=(0, 0, 0)
    )
