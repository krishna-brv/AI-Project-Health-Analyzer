from pathlib import Path
import pandas as pd
from docx import Document
from pypdf import PdfReader


def extract_text(path: str | None = None, raw_text: str | None = None) -> str:
    if raw_text:
        return raw_text.strip()
    if not path:
        return ""

    file_path = Path(path)
    if not file_path.exists():
        return ""
    suffix = file_path.suffix.lower()

    if suffix == ".pdf":
        reader = PdfReader(str(file_path))
        return "\n".join(page.extract_text() or "" for page in reader.pages).strip()
    if suffix in [".docx", ".doc"]:
        doc = Document(str(file_path))
        return "\n".join(p.text for p in doc.paragraphs).strip()
    if suffix in [".csv", ".tsv"]:
        sep = "\t" if suffix == ".tsv" else ","
        df = pd.read_csv(file_path, sep=sep)
        return df.to_csv(index=False)
    return file_path.read_text(encoding="utf-8", errors="ignore").strip()
