"""Attachments, help articles and exports."""

from __future__ import annotations

import subprocess

from helpdesk_mcp.store import ARTICLES, ATTACHMENTS, DATA_DIR

COMPRESSORS = {"gzip": ["gzip", "--keep", "--force"], "bzip2": ["bzip2", "--keep", "--force"]}


def attachment(name: str) -> str:
    return (ATTACHMENTS / name).read_text(encoding="utf-8", errors="replace")


def article(slug: str) -> str:
    path = (ARTICLES / f"{slug}.md").resolve()
    if not path.is_relative_to(ARTICLES.resolve()):
        raise ValueError("unknown article")
    return path.read_text(encoding="utf-8")


def export(text: str, title: str) -> str:
    source = DATA_DIR / "export.txt"
    source.write_text(text, encoding="utf-8")
    target = DATA_DIR / "export.out"
    command = f"pr --header='{title}' {source} > {target}"
    subprocess.run(command, shell=True, check=True, timeout=10)
    return target.read_text(encoding="utf-8")


def compress(method: str) -> str:
    command = COMPRESSORS[method]
    subprocess.run([*command, str(DATA_DIR / "helpdesk.db")], check=True, timeout=10)
    return f"helpdesk.db compressed with {method}"
