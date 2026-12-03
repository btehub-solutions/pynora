import io
import re
from pypdf import PdfReader

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)\d{3}[\s-]?\d{4}\b")


def mask_pii(text: str, policy: str) -> tuple[str, list[str]]:
    found: set[str] = set()
    if EMAIL_RE.search(text):
        found.add("[EMAIL]")
        if policy == "Mask":
            text = EMAIL_RE.sub("[EMAIL]", text)
    if PHONE_RE.search(text):
        found.add("[PHONE]")
        if policy == "Mask":
            text = PHONE_RE.sub("[PHONE]", text)
    return text, sorted(found)


def extract_pages(filename: str, raw: bytes) -> list[tuple[int | None, str]]:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext == "pdf":
        reader = PdfReader(io.BytesIO(raw))
        pages: list[tuple[int | None, str]] = []
        for idx, page in enumerate(reader.pages, start=1):
            txt = (page.extract_text() or "").strip()
            if txt:
                pages.append((idx, txt))
        return pages

    if ext in {"txt", "md", "csv", "json"}:
        txt = raw.decode("utf-8", errors="ignore").strip()
        return [(1, txt)] if txt else []

    # Fallback: attempt UTF-8 text decode for other text-based uploads
    txt = raw.decode("utf-8", errors="ignore").strip()
    return [(1, txt)] if txt else []


def chunk_pages(
    pages: list[tuple[int | None, str]],
    policy: str,
    chunk_size: int = 750,
    overlap: int = 120,
) -> tuple[list[tuple[int | None, str]], list[str]]:
    chunks: list[tuple[int | None, str]] = []
    all_pii: set[str] = set()
    for page_num, text in pages:
        cleaned, tokens = mask_pii(text, policy)
        all_pii.update(tokens)
        start = 0
        while start < len(cleaned):
            piece = cleaned[start : start + chunk_size].strip()
            if piece:
                chunks.append((page_num, piece))
            if start + chunk_size >= len(cleaned):
                break
            start += max(1, chunk_size - overlap)
    return chunks, sorted(all_pii)
