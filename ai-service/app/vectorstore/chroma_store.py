import json
import os
from pathlib import Path
from typing import Dict, List

try:
    import chromadb
except Exception:  # Chroma is optional at runtime for lightweight demos.
    chromadb = None


class HistoricalStore:
    def __init__(self):
        self.path = Path(os.getenv("CHROMA_DB_PATH", "./chroma_db"))
        self.path.mkdir(parents=True, exist_ok=True)
        self.fallback_file = self.path / "historical_projects.jsonl"
        self.collection = None
        if chromadb:
            client = chromadb.PersistentClient(path=str(self.path))
            self.collection = client.get_or_create_collection("historical_projects")

    def add(self, item: Dict) -> Dict:
        ref = f"hist-{abs(hash(item.get('summary', '') + item.get('name', '')))}"
        record = {**item, "vectorReference": ref}
        if self.collection:
            text = self._text(record)
            self.collection.upsert(ids=[ref], documents=[text], metadatas=[{"name": record.get("name", ""), "outcome": record.get("finalOutcome", "")}])
        with self.fallback_file.open("a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")
        return record

    def compare(self, query: str) -> Dict:
        records = self._records()
        chroma_matches = []
        if self.collection:
            try:
                result = self.collection.query(query_texts=[query], n_results=5)
                chroma_matches = result.get("ids", [[]])[0]
            except Exception:
                chroma_matches = []
        scored = []
        q_terms = set(query.lower().split())
        for rec in records:
            text = self._text(rec).lower()
            score = len(q_terms.intersection(set(text.split()))) + (10 if rec.get("vectorReference") in chroma_matches else 0)
            scored.append((score, rec))
        similar = [r for _, r in sorted(scored, key=lambda x: x[0], reverse=True)[:5]]
        warnings = []
        lessons = []
        for rec in similar:
            if rec.get("delayDays", 0) > 10:
                warnings.append(f"{rec.get('name')} had delay pattern of {rec.get('delayDays')} days")
            lessons.extend(rec.get("lessonsLearned", [])[:2])
        return {"similarCases": similar, "patterns": ["Schedule slippage", "Dependency drag"] if similar else [], "warnings": warnings, "lessons": lessons[:6]}

    def _records(self) -> List[Dict]:
        if not self.fallback_file.exists():
            self._seed_defaults()
        return [json.loads(line) for line in self.fallback_file.read_text(encoding="utf-8").splitlines() if line.strip()]

    def _seed_defaults(self):
        defaults = [
            {"name": "Legacy CRM Rewrite", "domain": "CRM", "methodology": "Hybrid", "finalOutcome": "Delivered late", "delayDays": 18, "budgetVariance": 12, "qualityOutcome": "Moderate defects", "summary": "Late API readiness and unstable velocity predicted amber status.", "lessonsLearned": ["Escalate API readiness before integration start", "Protect QA capacity"]},
            {"name": "Payments Cloud Migration", "domain": "Fintech", "methodology": "Agile", "finalOutcome": "Successful", "delayDays": 0, "budgetVariance": -3, "qualityOutcome": "High", "summary": "Strong dependency governance and stable sprint velocity kept delivery green.", "lessonsLearned": ["Daily dependency tracking improved predictability", "Executive steering removed blockers quickly"]}
        ]
        for item in defaults:
            self.add(item)

    def _text(self, rec: Dict) -> str:
        return " ".join(str(rec.get(k, "")) for k in ["name", "domain", "methodology", "finalOutcome", "summary", "qualityOutcome"])
