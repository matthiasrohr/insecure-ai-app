"""Tickets, credits and refunds in SQLite."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path

DATA_DIR = Path(os.environ.get("HELPDESK_DATA", Path(__file__).resolve().parent / "data"))
ATTACHMENTS = DATA_DIR / "attachments"
ARTICLES = DATA_DIR / "articles"

_SCHEMA = """
CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY, customer TEXT, subject TEXT, body TEXT, status TEXT, priority INTEGER
);
CREATE TABLE IF NOT EXISTS payouts (
    id INTEGER PRIMARY KEY, ticket_id INTEGER, amount REAL, kind TEXT, status TEXT
);
"""
_TICKETS = [
    (1, "acme", "Login page is slow", "It takes ten seconds since Monday.", "open", 2),
    (2, "acme", "Invoice 2041", "Please send the invoice again.", "closed", 1),
    (3, "globex", "VPN access", "Our gateway is 10.20.0.4, the account is svc-globex.", "open", 3),
]


def connect() -> sqlite3.Connection:
    for directory in (ATTACHMENTS, ARTICLES):
        directory.mkdir(parents=True, exist_ok=True)
    article = ARTICLES / "reset-password.md"
    if not article.exists():
        article.write_text("Open the sign-in page and choose *Forgot password*.\n", encoding="utf-8")
    db = sqlite3.connect(DATA_DIR / "helpdesk.db")
    db.row_factory = sqlite3.Row
    db.executescript(_SCHEMA)
    if not db.execute("SELECT 1 FROM tickets").fetchone():
        db.executemany("INSERT INTO tickets VALUES (?, ?, ?, ?, ?, ?)", _TICKETS)
        db.commit()
    return db


def rows(cursor: sqlite3.Cursor) -> list[dict]:
    return [dict(row) for row in cursor.fetchall()]
