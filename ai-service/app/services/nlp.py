import os
from typing import Any, Dict, List


def analyze_status_report(text: str, project: Dict[str, Any] | None = None) -> Dict[str, Any]:
    lower = text.lower()
    risk_terms = ["risk", "delay", "blocked", "dependency", "cost", "defect", "scope", "resource"]
    blockers = [line.strip("- ") for line in text.splitlines() if any(t in line.lower() for t in ["blocked", "blocker", "waiting", "dependency"])]
    risks = [term for term in risk_terms if term in lower]
    sentiment = "negative" if any(t in lower for t in ["critical", "red", "blocked", "missed"]) else "mixed" if risks else "positive"
    summary = summarize_text(text, project)
    return {
        "summary": summary,
        "blockers": blockers[:6],
        "risks": risks[:8],
        "sentiment": sentiment,
        "deliveryConcerns": [r for r in risks if r in ["delay", "dependency", "scope", "resource"]],
        "escalationThemes": [r for r in risks if r in ["cost", "dependency", "blocked", "defect"]],
    }


def summarize_text(text: str, project: Dict[str, Any] | None = None) -> str:
    clean = " ".join(text.split())
    name = (project or {}).get("name", "The project")
    if not clean:
        return f"{name} has no report text available for summarization."
    return f"{name}: {clean[:420]}{'...' if len(clean) > 420 else ''}"


def recommendation_text(analysis: Dict[str, Any]) -> Dict[str, List[str]]:
    recs = analysis.get("latestHealth", {}).get("recommendations") or analysis.get("recommendations") or []
    if not recs:
        recs = ["Confirm top three delivery risks, assign owners, and review progress within one week"]
    return {"recommendations": recs, "governanceActions": ["Review at PMO forum", "Update RAID log", "Refresh recovery plan"]}


def executive_summary(payload: Dict[str, Any]) -> Dict[str, Any]:
    project = payload.get("project") or {}
    latest = (payload.get("healthHistory") or [{}])[0]
    score = latest.get("overallScore") or project.get("healthScore", 0)
    status = latest.get("overallStatus") or project.get("healthStatus", "Amber")
    reasons = latest.get("reasons") or []
    return {
        "title": f"{project.get('name', 'Project')} executive health summary",
        "summary": f"Current delivery health is {status} with a score of {score}. " + (" ".join(reasons[:2]) if reasons else "No material exceptions were found in the latest analysis."),
        "decisionsNeeded": ["Confirm recovery priorities", "Validate budget and timeline assumptions"] if status != "Green" else ["No immediate executive decision required"],
        "nextReview": "Next governance checkpoint"
    }
