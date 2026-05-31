import json
import os
import re
from typing import Any, Dict


def _gemini_api_key() -> str | None:
    return os.getenv("GOOGLE_API_KEY") or os.getenv("GEMINI_API_KEY")


def _groq_api_key() -> str | None:
    return os.getenv("GROQ_API_KEY")


def llm_enabled() -> bool:
    provider = os.getenv("LLM_PROVIDER", "local").lower()
    return (provider == "openai" and bool(os.getenv("OPENAI_API_KEY"))) or (
        provider == "gemini" and bool(_gemini_api_key())
    )


def enhance_health_analysis(payload: Dict[str, Any], scored: Dict[str, Any]) -> Dict[str, Any]:
    provider = os.getenv("LLM_PROVIDER", "local").lower()
    if provider == "openai" and os.getenv("OPENAI_API_KEY"):
        return _openai_enhance(payload, scored)
    if provider == "gemini" and _gemini_api_key():
        return _gemini_enhance(payload, scored)
    return scored


def project_chat(payload: Dict[str, Any]) -> Dict[str, Any]:
    local = _local_project_chat(payload)
    if _groq_api_key():
        return _groq_project_chat(payload, local)
    return {
        **local,
        "llmWarning": "Groq key is not configured. Add GROQ_API_KEY in ai-service/.env to enable Project Coach AI chat.",
    }


def _prompt(payload: Dict[str, Any], scored: Dict[str, Any]) -> str:
    compact = {
        "project": payload.get("project"),
        "milestones": payload.get("milestones", [])[:8],
        "sprints": payload.get("sprints", [])[-6:],
        "risks": payload.get("risks", [])[:10],
        "issues": payload.get("issues", [])[:10],
        "dependencies": payload.get("dependencies", [])[:10],
        "defects": payload.get("defects", [])[:10],
        "statusReports": payload.get("statusReports", [])[:5],
        "calculatedScore": scored,
    }
    return (
        "You are a senior PMO delivery health analyst. Return only valid JSON. "
        "Use the calculated score/status as the numeric source of truth, but improve the executive wording. "
        "JSON shape: {\"keyReasons\": string[], \"recommendations\": string[], "
        "\"executiveSummary\": string, \"risksDetected\": string[]}.\n\n"
        f"Project payload:\n{json.dumps(compact, default=str)}"
    )


def _chat_prompt(payload: Dict[str, Any], local: Dict[str, Any]) -> str:
    wants_project_advice = _project_advice_requested(payload.get("question"), payload.get("project"))
    compact = {
        "question": payload.get("question"),
        "project": payload.get("project"),
        "milestones": payload.get("milestones", [])[:10],
        "sprints": payload.get("sprints", [])[-8:],
        "risks": payload.get("risks", [])[:12],
        "issues": payload.get("issues", [])[:12],
        "dependencies": payload.get("dependencies", [])[:12],
        "defects": payload.get("defects", [])[:12],
        "statusReports": payload.get("statusReports", [])[-5:],
        "healthHistory": payload.get("healthHistory", [])[:5],
        "localAssessment": local if wants_project_advice else {},
        "chatHistory": payload.get("chatHistory", [])[-6:],
    }
    return (
        "You are a practical project delivery coach inside a project health analyzer. "
        "Chat naturally like ChatGPT with the judgment of a helpful senior project manager. "
        "Answer every user message directly, including greetings, follow-up questions, general project-management questions, and casual conversation. "
        "Use the supplied project data when the user asks about this project, updates, mistakes, risks, score, blockers, or next steps. "
        "Do not force a dashboard-style analysis for greetings, small talk, or general questions. "
        "For casual or general messages, set updatesToMake, mistakesFound, and nextActions to empty arrays unless the user asks for them. "
        "Call out mistakes without insulting the user. If data is missing, say exactly what update should be added. "
        "Return only valid JSON with this shape: "
        "{\"answer\": string, \"updatesToMake\": string[], \"mistakesFound\": string[], "
        "\"nextActions\": string[], \"confidence\": \"High\"|\"Medium\"|\"Low\"}.\n\n"
        f"Project context:\n{json.dumps(compact, default=str)}"
    )


def _merge(scored: Dict[str, Any], data: Dict[str, Any]) -> Dict[str, Any]:
    merged = dict(scored)
    for key in ["keyReasons", "recommendations", "risksDetected", "executiveSummary"]:
        if data.get(key):
            merged[key] = data[key]
    return merged


def _load_json(text: str) -> Dict[str, Any]:
    clean = text.strip()
    fenced = re.match(r"^```(?:json)?\s*(.*?)\s*```$", clean, re.DOTALL | re.IGNORECASE)
    if fenced:
        clean = fenced.group(1).strip()
    return json.loads(clean)


def _openai_enhance(payload: Dict[str, Any], scored: Dict[str, Any]) -> Dict[str, Any]:
    try:
        from openai import OpenAI

        client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": "Return strict JSON only."},
                {"role": "user", "content": _prompt(payload, scored)},
            ],
            temperature=0.2,
            response_format={"type": "json_object"},
        )
        data = json.loads(response.choices[0].message.content)
        return _merge(scored, data)
    except Exception as exc:
        return {**scored, "llmWarning": f"OpenAI enhancement failed: {exc}"}


def _gemini_enhance(payload: Dict[str, Any], scored: Dict[str, Any]) -> Dict[str, Any]:
    try:
        import google.generativeai as genai

        genai.configure(api_key=_gemini_api_key())
        model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-2.5-flash"))
        response = model.generate_content(
            _prompt(payload, scored),
            generation_config={"temperature": 0.2, "response_mime_type": "application/json"},
        )
        data = _load_json(response.text)
        return _merge(scored, data)
    except Exception as exc:
        return {**scored, "llmWarning": f"Gemini enhancement failed: {exc}"}


def _groq_project_chat(payload: Dict[str, Any], local: Dict[str, Any]) -> Dict[str, Any]:
    try:
        from openai import OpenAI

        client = OpenAI(
            api_key=_groq_api_key(),
            base_url=os.getenv("GROQ_BASE_URL", "https://api.groq.com/openai/v1"),
        )
        response = client.chat.completions.create(
            model=os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
            messages=[
                {"role": "system", "content": "Return strict JSON only."},
                {"role": "user", "content": _chat_prompt(payload, local)},
            ],
            temperature=0.25,
            response_format={"type": "json_object"},
        )
        return _merge_chat(local, json.loads(response.choices[0].message.content))
    except Exception as exc:
        return {**local, "llmWarning": f"Groq chat failed: {exc}"}


def _merge_chat(local: Dict[str, Any], data: Dict[str, Any]) -> Dict[str, Any]:
    merged = dict(local)
    for key in ["answer", "updatesToMake", "mistakesFound", "nextActions", "confidence"]:
        if data.get(key):
            merged[key] = data[key]
    if not _project_advice_requested(local.get("question"), local.get("project")):
        merged["updatesToMake"] = []
        merged["mistakesFound"] = []
        merged["nextActions"] = []
    return merged


def _local_project_chat(payload: Dict[str, Any]) -> Dict[str, Any]:
    question = str(payload.get("question") or "").strip()
    casual = question.lower() in ["hi", "hello", "hey", "yo", "sup", "hii", "hola"]
    project = payload.get("project") or {}
    milestones = payload.get("milestones", [])
    sprints = payload.get("sprints", [])
    risks = payload.get("risks", [])
    issues = payload.get("issues", [])
    dependencies = payload.get("dependencies", [])
    defects = payload.get("defects", [])
    reports = payload.get("statusReports", [])
    health = (payload.get("healthHistory") or [{}])[0]

    updates = []
    mistakes = []
    actions = []

    if not reports:
        updates.append("Add a current status report with progress, blockers, risks, budget, and next milestone.")
        mistakes.append("No recent status narrative is available, so leadership cannot see what changed.")
    if any((m.get("slippageDays", 0) or 0) > 0 for m in milestones):
        updates.append("Update delayed milestones with revised dates, owners, and recovery notes.")
        mistakes.append("Milestone slippage exists but needs clearer recovery ownership.")
        actions.append("Re-baseline delayed milestones and publish the recovery plan.")
    if any(str(d.get("status", "")).lower() in ["blocked", "delayed"] for d in dependencies):
        updates.append("Escalate blocked or delayed dependencies with due dates and external owners.")
        mistakes.append("Dependency risk is being tracked, but escalation detail is not strong enough.")
        actions.append("Schedule a dependency review and assign an escalation owner.")
    if any(str(i.get("status", "")).lower() != "closed" for i in issues):
        updates.append("Close stale issues or add due dates and owners for every open blocker.")
        mistakes.append("Open issues are still contributing to delivery uncertainty.")
    if any(str(r.get("status", "")).lower() != "closed" for r in risks):
        updates.append("Refresh open risks with mitigation plans and probability/impact ratings.")
        mistakes.append("Risks are present, but mitigation follow-through needs evidence.")
    if any(str(d.get("severity", "")).lower() in ["high", "critical"] and str(d.get("status", "")).lower() != "closed" for d in defects):
        updates.append("Prioritize high or critical defects and record expected resolution dates.")
        mistakes.append("Quality signals are open while release confidence is being measured.")
        actions.append("Run a defect triage and protect QA capacity.")
    if sprints and any((s.get("completedStoryPoints", 0) or 0) < (s.get("plannedStoryPoints", 0) or 0) for s in sprints):
        updates.append("Update sprint scope, spillover, and blocker notes for the latest iteration.")
        mistakes.append("Sprint commitment versus completion shows planning or capacity mismatch.")
    if project.get("budget") and (project.get("actualCost", 0) or 0) > project.get("budget"):
        updates.append("Add a cost variance explanation and corrective funding decision.")
        mistakes.append("Actual cost is above budget without enough corrective context.")
        actions.append("Review burn rate and agree whether to reduce scope or approve funding.")

    if not updates:
        updates.append("Keep status reports, sprint metrics, and RAID items updated weekly.")
    if not mistakes:
        mistakes.append("No major delivery hygiene gaps are obvious from the current signals.")
    if not actions:
        actions.append("Run AI health analysis after the next meaningful project update.")

    score = health.get("overallScore") or project.get("healthScore", 0)
    status = health.get("overallStatus") or project.get("healthStatus", "Amber")
    name = project.get("name", "this project")
    if casual:
        answer = (
            f"Hey, I am here. I can help you review {name}, figure out what to update, "
            "spot delivery mistakes, or decide what to fix next."
        )
        return {
            "answer": answer,
            "updatesToMake": [],
            "mistakesFound": [],
            "nextActions": [],
            "confidence": "High",
        }

    answer = f"{name} is currently {status} with a health score of {score}. {updates[0]} {mistakes[0]}"
    return {
        "answer": answer,
        "updatesToMake": updates[:6],
        "mistakesFound": mistakes[:6],
        "nextActions": actions[:5],
        "confidence": "Medium" if reports else "Low",
        "question": question,
        "project": project,
    }


def _project_advice_requested(question: Any, project: Dict[str, Any] | None = None) -> bool:
    text = str(question or "").lower()
    project_name = str((project or {}).get("name", "")).lower()
    if project_name and project_name in text:
        return True
    advice_terms = [
        "my project", "this project", "current project", "our project", "score", "health",
        "update", "mistake", "wrong", "risk", "issue", "blocker", "milestone", "sprint",
        "dependency", "defect", "delay", "budget", "status", "recommend", "fix", "next action",
        "what should i do", "what do i do", "improve"
    ]
    return any(term in text for term in advice_terms)
