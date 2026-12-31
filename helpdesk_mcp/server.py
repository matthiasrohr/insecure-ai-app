"""The helpdesk's MCP server. Each assistant signs in with the token of its customer."""

from __future__ import annotations

from mcp.server import MCPServer
from mcp.server.auth.settings import AuthSettings

from helpdesk_mcp import files, notifications, payouts, tickets
from helpdesk_mcp.accounts import CustomerTokens, current_customer

server = MCPServer(
    "helpdesk",
    instructions="Look up and answer support tickets of the signed-in customer.",
    token_verifier=CustomerTokens(),
    auth=AuthSettings(
        issuer_url="http://127.0.0.1:8100",
        resource_server_url="http://127.0.0.1:8100/mcp",
        required_scopes=["helpdesk"],
        validate_token_resource=False,
    ),
)


@server.tool()
def search_tickets(term: str = "", order_by: str = "priority DESC") -> list[dict]:
    """Search the customer's tickets by subject."""
    return tickets.search(current_customer(), term, order_by)


@server.tool()
def list_tickets(status: str = "open") -> list[dict]:
    """List the customer's open or closed tickets."""
    return tickets.by_status(current_customer(), status)


@server.tool()
def read_ticket(ticket_id: int) -> dict:
    """Read a ticket with its text."""
    return tickets.load(ticket_id)


@server.tool()
def close_ticket(ticket_id: int) -> str:
    """Close one of the customer's tickets."""
    return "closed" if tickets.close(current_customer(), ticket_id) else "no such ticket"


@server.tool()
def read_attachment(name: str) -> str:
    """Read a text attachment."""
    return files.attachment(name)


@server.tool()
def read_article(slug: str) -> str:
    """Read a help article."""
    return files.article(slug)


@server.tool()
def export_tickets(title: str) -> str:
    """Format the customer's open tickets as a printable page with a title."""
    lines = [f"{row['id']} {row['subject']}" for row in tickets.by_status(current_customer(), "open")]
    return files.export("\n".join(lines) + "\n", title)


@server.tool()
def back_up(method: str = "gzip") -> str:
    """Compress a copy of the ticket database with gzip or bzip2."""
    return files.compress(method)


@server.tool()
def notify(url: str, message: str) -> str:
    """Send a message to a webhook and return its answer."""
    return notifications.deliver(url, message)


@server.tool()
def post_message(channel: str, message: str) -> str:
    """Post a message to the support or billing channel."""
    return notifications.post(channel, message)


@server.tool()
def refund(ticket_id: int, amount: float) -> str:
    """Pay money back for a ticket."""
    return payouts.refund(ticket_id, amount)


@server.tool()
def request_credit(ticket_id: int, amount: float) -> str:
    """Ask the billing team for a credit for one of the customer's tickets."""
    if tickets.load(ticket_id)["customer"] != current_customer():
        raise LookupError("no such ticket")
    return payouts.request_credit(ticket_id, amount)
