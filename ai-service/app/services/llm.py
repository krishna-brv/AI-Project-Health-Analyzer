import json
import os
from typing import Any, Dict


def llm_enabled() -> bool:
    provider = os.getenv("LLM_PROVIDER", "local").lower()
    return (provider == "openai" and bool(os.getenv("OPENAI_API_KEY"))) or (
        provider == "gemini" and bool(os.getenv("GOOGLE_API_KEY"))
    )


def enhance_health_analysis(payload: Dict[str, Any], scored: Dict[str, Any]) -> Dict[str, Any]:
    provider = os.getenv("LLM_PROVIDER", "local").lower()
    if provider == "openai" and os.getenv("OPENAI_API_KEY"):
        return _openai_enhance(payload, scored)
    if provider == "gemini" and os.getenv("GOOGLE_API_KEY"):
        return _gemini_enhance(payload, scored)
    return scored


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


def _merge(scored: Dict[str, Any], data: Dict[str, Any]) -> Dict[str, Any]:
    merged = dict(scored)
    for key in ["keyReasons", "recommendations", "risksDetected", "executiveSummary"]:
        if data.get(key):
            merged[key] = data[key]
    return merged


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

        genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
        model = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-1.5-flash"))
        response = model.generate_content(_prompt(payload, scored))
        text = response.text.strip().removeprefix("```json").removesuffix("```").strip()
        data = json.loads(text)
        return _merge(scored, data)
    except Exception as exc:
        return {**scored, "llmWarning": f"Gemini enhancement failed: {exc}"}
