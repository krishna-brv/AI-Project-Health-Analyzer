from statistics import mean
from typing import Any, Dict, List

WEIGHTS = {
    "schedule": 0.20,
    "scope": 0.15,
    "cost": 0.15,
    "quality": 0.15,
    "resource": 0.10,
    "dependency": 0.10,
    "riskIssue": 0.10,
    "stakeholder": 0.05,
}


def clamp(value: float) -> int:
    return max(0, min(100, round(value)))


def classify(score: int) -> str:
    if score >= 80:
        return "Green"
    if score >= 60:
        return "Amber"
    return "Red"


def severity_penalty(items: List[Dict[str, Any]], base: int = 100) -> int:
    penalty_map = {"Low": 4, "Medium": 9, "High": 16, "Critical": 26}
    return clamp(base - sum(penalty_map.get(str(i.get("severity", "Medium")), 9) for i in items if i.get("status") != "Closed"))


def health_score(payload: Dict[str, Any]) -> Dict[str, Any]:
    project = payload.get("project") or {}
    milestones = payload.get("milestones", [])
    sprints = payload.get("sprints", [])
    risks = payload.get("risks", [])
    issues = payload.get("issues", [])
    dependencies = payload.get("dependencies", [])
    defects = payload.get("defects", [])
    reports = payload.get("statusReports", [])

    avg_slip = mean([m.get("slippageDays", 0) or 0 for m in milestones] or [0])
    schedule = clamp(100 - avg_slip * 3 - sum(1 for m in milestones if str(m.get("status", "")).lower() == "delayed") * 12)

    sprint_ratios = [
        (s.get("completedStoryPoints", 0) or 0) / max((s.get("plannedStoryPoints", 1) or 1), 1)
        for s in sprints
    ]
    scope = clamp(mean(sprint_ratios or [0.85]) * 100 - sum((s.get("spillover", 0) or 0) for s in sprints) * 0.8)

    budget = project.get("budget", 0) or 0
    actual = project.get("actualCost", 0) or 0
    cost = 85 if budget == 0 else clamp(100 - max(0, (actual - budget) / budget) * 180)

    quality = severity_penalty(defects, 96)
    resource = clamp(88 - sum(1 for r in reports if "resource" in str(r).lower()) * 8)
    dependency = clamp(100 - sum(22 for d in dependencies if str(d.get("status", "")).lower() in ["delayed", "blocked"]))
    risk_issue = clamp((severity_penalty(risks, 100) + severity_penalty(issues, 100)) / 2)

    negative_terms = ["blocked", "delay", "escalat", "concern", "critical", "red", "risk"]
    combined_text = " ".join([r.get("reportText", "") or r.get("aiSummary", "") or "" for r in reports]).lower()
    word_count = len([w for w in combined_text.split() if w.strip()])
    vague = word_count < 8 or any(term in combined_text for term in ["i dont know", "i don't know", "not sure", "unknown", "no idea"])
    if vague:
        schedule = clamp(schedule - 18)
        scope = clamp(scope - 12)
        cost = clamp(cost - 8)
        quality = clamp(quality - 10)
        resource = clamp(resource - 14)
        dependency = clamp(dependency - 8)
        risk_issue = clamp(risk_issue - 10)
    stakeholder = clamp(86 - sum(combined_text.count(term) for term in negative_terms) * 4 - (22 if vague else 0))

    dimensions = {
        "schedule": schedule,
        "scope": scope,
        "cost": cost,
        "quality": quality,
        "resource": resource,
        "dependency": dependency,
        "riskIssue": risk_issue,
        "stakeholder": stakeholder,
    }
    overall = clamp(sum(dimensions[k] * WEIGHTS[k] for k in WEIGHTS))

    reasons = build_reasons(dimensions, milestones, sprints, dependencies, defects, risks, issues, vague)
    recs = build_recommendations(dimensions, vague)
    return {
        "overallScore": overall,
        "overallStatus": classify(overall),
        "dimensionScores": {
            "schedule": schedule,
            "scope": scope,
            "cost": cost,
            "quality": quality,
            "resource": resource,
            "dependency": dependency,
            "stakeholder": stakeholder,
        },
        "riskIssueScore": risk_issue,
        "keyReasons": reasons,
        "recommendations": recs,
        "risksDetected": [r.get("title", "Unnamed risk") for r in risks if r.get("status") != "Closed"],
    }


def build_reasons(dimensions, milestones, sprints, dependencies, defects, risks, issues, vague=False):
    reasons = []
    if vague:
        reasons.append("The status update is too sparse to establish high delivery confidence")
    if dimensions["schedule"] < 70:
        delayed = sum(1 for m in milestones if (m.get("slippageDays", 0) or 0) > 5)
        reasons.append(f"{delayed or 'Multiple'} milestones show schedule slippage beyond tolerance")
    if dimensions["scope"] < 70:
        reasons.append("Sprint completion ratio and spillover indicate scope delivery pressure")
    if dimensions["cost"] < 70:
        reasons.append("Actual cost is trending above approved budget")
    if dimensions["quality"] < 70:
        reasons.append("Open high-severity defects are reducing release confidence")
    if dimensions["dependency"] < 70:
        reasons.append("External dependency delays are constraining delivery flow")
    if dimensions["riskIssue"] < 70:
        reasons.append("Risk and issue severity mix requires leadership attention")
    return reasons or ["Project signals are broadly within expected control thresholds"]


def build_recommendations(dimensions, vague=False):
    recs = []
    if vague:
        recs.append("Add a clearer status update covering progress, blockers, timeline, risks, budget, and next milestone")
    if dimensions["schedule"] < 70:
        recs.append("Re-baseline delayed milestones and publish owner/date recovery actions")
    if dimensions["scope"] < 70:
        recs.append("Freeze low-priority scope and protect sprint capacity for committed work")
    if dimensions["cost"] < 70:
        recs.append("Run a cost variance review and approve corrective funding decisions")
    if dimensions["quality"] < 70:
        recs.append("Add focused QA capacity for critical modules and defect escape analysis")
    if dimensions["dependency"] < 70:
        recs.append("Escalate external dependencies in the next governance meeting")
    if dimensions["stakeholder"] < 70:
        recs.append("Schedule stakeholder alignment and reset communication cadence")
    return recs or ["Continue current governance cadence and monitor leading indicators weekly"]
