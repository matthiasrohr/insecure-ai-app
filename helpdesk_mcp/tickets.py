"""Ticket queries."""

from __future__ import annotations

from helpdesk_mcp.store import connect, rows

STATUSES = ("open", "closed")


def search(customer: str, term: str, order_by: str) -> list[dict]:
    with connect() as db:
        return rows(
            db.execute(
                f"SELECT id, subject, status FROM tickets WHERE customer = ? AND subject LIKE ? ORDER BY {order_by}",
                (customer, f"%{term}%"),
            )
        )


def by_status(customer: str, status: str) -> list[dict]:
    if status not in STATUSES:
        raise ValueError("status is open or closed")
    with connect() as db:
        return rows(
            db.execute(
                "SELECT id, subject, status FROM tickets WHERE customer = ? AND status = ?", (customer, status)
            )
        )


def load(ticket_id: int) -> dict:
    with connect() as db:
        found = db.execute("SELECT * FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
    if found is None:
        raise LookupError("no such ticket")
    return dict(found)


def close(customer: str, ticket_id: int) -> bool:
    with connect() as db:
        changed = db.execute(
            "UPDATE tickets SET status = 'closed' WHERE id = ? AND customer = ?", (ticket_id, customer)
        )
    return changed.rowcount == 1
