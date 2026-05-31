from fastapi import APIRouter
from app.models.schemas import ExtractTextRequest, GenericPayload, HistoricalProjectRequest
from app.services.extraction import extract_text
from app.services.nlp import analyze_status_report, executive_summary, recommendation_text
from app.services.scoring import health_score
from app.services.llm import enhance_health_analysis, project_chat
from app.vectorstore.chroma_store import HistoricalStore

router = APIRouter()
store = HistoricalStore()


@router.post("/extract-text")
def extract_text_endpoint(payload: ExtractTextRequest):
    text = extract_text(path=payload.path, raw_text=payload.text)
    return {"text": text, "characters": len(text)}


@router.post("/analyze-status-report")
def analyze_status_report_endpoint(payload: GenericPayload):
    text = payload.statusReportText or "\n".join(r.get("reportText", "") for r in payload.statusReports)
    return analyze_status_report(text, payload.project)


@router.post("/health-score")
def health_score_endpoint(payload: GenericPayload):
    project_payload = payload.model_dump()
    scored = health_score(project_payload)
    return enhance_health_analysis(project_payload, scored)


@router.post("/project-chat")
def project_chat_endpoint(payload: GenericPayload):
    return project_chat(payload.model_dump())


@router.post("/recommendations")
def recommendations_endpoint(payload: GenericPayload):
    scored = health_score(payload.model_dump())
    return recommendation_text({"recommendations": scored["recommendations"]})


@router.post("/executive-summary")
def executive_summary_endpoint(payload: GenericPayload):
    return executive_summary(payload.model_dump())


@router.post("/index-historical-project")
def index_historical_project(payload: HistoricalProjectRequest):
    return store.add(payload.model_dump())


@router.post("/compare-history")
def compare_history(payload: GenericPayload):
    project = payload.project or {}
    text = " ".join([
        project.get("name", ""),
        project.get("description", ""),
        " ".join(r.get("reportText", "") for r in payload.statusReports),
    ])
    return store.compare(text)
