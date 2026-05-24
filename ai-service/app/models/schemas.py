from typing import Any, Dict, List, Optional
from pydantic import BaseModel


class ExtractTextRequest(BaseModel):
    path: Optional[str] = None
    text: Optional[str] = None


class GenericPayload(BaseModel):
    project: Optional[Dict[str, Any]] = None
    milestones: List[Dict[str, Any]] = []
    sprints: List[Dict[str, Any]] = []
    risks: List[Dict[str, Any]] = []
    issues: List[Dict[str, Any]] = []
    dependencies: List[Dict[str, Any]] = []
    defects: List[Dict[str, Any]] = []
    statusReports: List[Dict[str, Any]] = []
    healthHistory: List[Dict[str, Any]] = []
    statusReportText: Optional[str] = None


class HistoricalProjectRequest(BaseModel):
    name: str
    domain: str = "General"
    methodology: str = "Hybrid"
    finalOutcome: str
    delayDays: int = 0
    budgetVariance: float = 0
    qualityOutcome: str = ""
    summary: str
    lessonsLearned: List[str] = []
