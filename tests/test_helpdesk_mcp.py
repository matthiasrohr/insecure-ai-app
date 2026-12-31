"""The helpdesk MCP server: tools answer, and callers get their own data."""

from __future__ import annotations

import pytest

pytest.importorskip("mcp")

from helpdesk_mcp import files, payouts, server, store, tickets  # noqa: E402


@pytest.fixture(autouse=True)
def helpdesk(tmp_path, monkeypatch):
    monkeypatch.setattr(store, "DATA_DIR", tmp_path)
    monkeypatch.setattr(files, "DATA_DIR", tmp_path)
    for module in (store, files):
        monkeypatch.setattr(module, "ATTACHMENTS", tmp_path / "attachments")
        monkeypatch.setattr(module, "ARTICLES", tmp_path / "articles")
    monkeypatch.setattr(server, "current_customer", lambda: "acme")
    store.connect().close()


def test_tickets_are_found_and_listed():
    assert [row["id"] for row in server.search_tickets("invoice")] == [2]
    assert [row["id"] for row in server.list_tickets("open")] == [1]
    assert server.read_ticket(1)["subject"] == "Login page is slow"


def test_another_status_and_ticket_are_refused():
    with pytest.raises(ValueError):
        server.list_tickets("open' OR '1'='1")
    assert server.close_ticket(3) == "no such ticket"
    assert tickets.load(3)["status"] == "open"


def test_articles_and_backups():
    assert "Forgot password" in server.read_article("reset-password")
    with pytest.raises(ValueError):
        server.read_article("../../etc/passwd")
    with pytest.raises(KeyError):
        server.back_up("gzip; id")


def test_the_export_has_its_title():
    assert "Open tickets" in server.export_tickets("Open tickets")


def test_a_credit_waits_for_the_billing_team():
    assert "waits" in server.request_credit(1, 5)
    with pytest.raises(LookupError):
        server.request_credit(3, 5)
    assert payouts.approve(1) and not payouts.approve(1)
