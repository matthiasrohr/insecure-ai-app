"""Customers of the helpdesk and the access tokens of their assistants."""

from __future__ import annotations

import os

from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken

CUSTOMERS = {"acme": "ACME Corp", "globex": "Globex Ltd"}


class CustomerTokens:
    """Looks a bearer token up in the environment: HELPDESK_TOKEN_ACME, HELPDESK_TOKEN_GLOBEX."""

    async def verify_token(self, token: str) -> AccessToken | None:
        for customer in CUSTOMERS:
            expected = os.environ.get(f"HELPDESK_TOKEN_{customer.upper()}")
            if expected and token == expected:
                return AccessToken(token=token, client_id=customer, scopes=["helpdesk"])
        return None


def current_customer() -> str:
    token = get_access_token()
    if token is None:
        raise PermissionError("sign in first")
    return token.client_id
