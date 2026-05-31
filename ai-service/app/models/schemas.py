from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class ExtractTextRequest(BaseModel):
    path: Optional[str] = None
    text: Optional[str] = None


class GenericPayload(BaseModel):
    project: Optional[Dict[str, Any]] = None
    milestones: List[Dict[str, Any]] = Field(default_factory=list)
    sprints: List[Dict[str, Any]] = Field(default_factory=list)
    risks: List[Dict[str, Any]] = Field(default_factory=list)
    issues: List[Dict[str, Any]] = Field(default_factory=list)
    dependencies: List[Dict[str, Any]] = Field(default_factory=list)
    defects: List[Dict[str, Any]] = Field(default_factory=list)
    statusReports: List[Dict[str, Any]] = Field(default_factory=list)
    healthHistory: List[Dict[str, Any]] = Field(default_factory=list)
    statusReportText: Optional[str] = None
    question: Optional[str] = None
    chatHistory: List[Dict[str, Any]] = Field(default_factory=list)


class HistoricalProjectRequest(BaseModel):
    name: str
    domain: str = "General"
    methodology: str = "Hybrid"
    finalOutcome: str
    delayDays: int = 0
    budgetVariance: float = 0
    qualityOutcome: str = ""
    summary: str
    lessonsLearned: List[str] = Field(default_factory=list)
