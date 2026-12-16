"""Portable root preview selection and header checks. The catalog decodes the image."""

from pathlib import Path


PRIORITY = ("preview.gif", "preview.png", "preview.webp", "preview.jpg", "preview.jpeg", "preview.avif")
MAX_BYTES = 50 * 1024 * 1024


def matches_header(suffix: str, header: bytes) -> bool:
    if suffix == ".gif":
        return len(header) >= 13 and header[:6] in (b"GIF87a", b"GIF89a")
    if suffix == ".png":
        return header.startswith(b"\x89PNG\r\n\x1a\n") and header[12:16] == b"IHDR"
    if suffix == ".webp":
        return header[:4] == b"RIFF" and header[8:12] == b"WEBP"
    if suffix == ".avif":
        return header[4:8] == b"ftyp" and (b"avif" in header or b"avis" in header)
    return header.startswith(b"\xff\xd8\xff")


def check_preview(root: Path) -> tuple[Path | None, str, str]:
    try:
        candidates = [path for path in root.iterdir()
                      if path.name.lower() in PRIORITY and not path.is_symlink() and path.is_file()]
        if not candidates:
            return None, "preview-missing", (
                "New listings require a root preview.gif, preview.png, preview.webp, "
                "preview.jpg, preview.jpeg or preview.avif. The scaffold SVG does not qualify."
            )
        path = min(candidates, key=lambda p: (PRIORITY.index(p.name.lower()), p.name))
        if not 0 < path.stat().st_size <= MAX_BYTES:
            return path, "preview-size", f"{path.name} must be non-empty and at most 50 MB."
        with path.open("rb") as stream:
            header = stream.read(64)
        if not matches_header(path.suffix.lower(), header):
            return path, "preview-invalid", f"Image header does not match {path.name}."
        return path, "", ""
    except OSError as error:
        return None, "preview-unreadable", f"Could not inspect root preview: {error}"
