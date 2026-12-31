"""Messages to other systems."""

from __future__ import annotations

import httpx

CHANNELS = {
    "support": "https://hooks.example.com/support",
    "billing": "https://hooks.example.com/billing",
}


def deliver(url: str, message: str) -> str:
    response = httpx.post(url, json={"text": message}, timeout=10)
    return f"{response.status_code} {response.text[:2000]}"


def post(channel: str, message: str) -> str:
    return deliver(CHANNELS[channel], message)
