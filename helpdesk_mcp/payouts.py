"""Refunds and credits."""

from __future__ import annotations

from helpdesk_mcp.store import connect


def refund(ticket_id: int, amount: float) -> str:
    with connect() as db:
        db.execute(
            "INSERT INTO payouts (ticket_id, amount, kind, status) VALUES (?, ?, 'refund', 'paid')",
            (ticket_id, amount),
        )
    return f"refunded {amount:.2f} for ticket {ticket_id}"


def request_credit(ticket_id: int, amount: float) -> str:
    with connect() as db:
        db.execute(
            "INSERT INTO payouts (ticket_id, amount, kind, status) VALUES (?, ?, 'credit', 'waiting')",
            (ticket_id, amount),
        )
    return f"credit of {amount:.2f} for ticket {ticket_id} waits for the billing team"


def approve(payout_id: int) -> bool:
    """Used by the billing team's command line: python -m helpdesk_mcp.payouts <id>."""
    with connect() as db:
        changed = db.execute(
            "UPDATE payouts SET status = 'paid' WHERE id = ? AND status = 'waiting'", (payout_id,)
        )
    return changed.rowcount == 1


if __name__ == "__main__":
    import sys

    print("paid" if approve(int(sys.argv[1])) else "nothing to approve")
