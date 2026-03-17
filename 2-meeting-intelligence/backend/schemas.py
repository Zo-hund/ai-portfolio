from pydantic import BaseModel
from typing import List, Optional, Literal


class ActionItem(BaseModel):
    task: str
    owner: str
    due_date: Optional[str] = None
    priority: Literal["high", "medium", "low"]


class MeetingSummary(BaseModel):
    title: str
    date: Optional[str] = None
    attendees: List[str]
    executive_summary: str
    key_decisions: List[str]
    action_items: List[ActionItem]
    next_steps: List[str]
    parking_lot: List[str]


class AnalyzeRequest(BaseModel):
    notes: str
    simulate: bool = False


class ExportRequest(BaseModel):
    summary: MeetingSummary
