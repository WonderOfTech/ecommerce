"""Admin sign-in with one shared password.

The password comes from the ADMIN_PASSWORD environment variable. When it is
not set, admin is open, as the local challenge build expects (no sign-in).
Set REQUIRE_ADMIN_PASSWORD=1 (the Docker image does) to refuse to start
without a password, so a deployed shop can't end up with an open admin.

A successful sign-in returns a token "<expiry>.<signature>", where the
signature is an HMAC of the expiry keyed by the password. Changing the
password therefore signs everyone out.
"""
import hashlib
import hmac
import os
import time

from fastapi import Header, HTTPException

TOKEN_TTL_SECONDS = 7 * 24 * 3600


def admin_password() -> str | None:
    return os.environ.get("ADMIN_PASSWORD") or None


def check_config() -> None:
    if os.environ.get("REQUIRE_ADMIN_PASSWORD") == "1" and not admin_password():
        raise RuntimeError("ADMIN_PASSWORD must be set (REQUIRE_ADMIN_PASSWORD=1)")


def _sign(expiry: int, password: str) -> str:
    key = hashlib.sha256(b"take-ownership-admin:" + password.encode()).digest()
    return hmac.new(key, str(expiry).encode(), hashlib.sha256).hexdigest()


def password_matches(candidate: str) -> bool:
    password = admin_password()
    return password is not None and hmac.compare_digest(candidate.encode(), password.encode())


def issue_token() -> tuple[str, int]:
    password = admin_password()
    assert password is not None
    expiry = int(time.time()) + TOKEN_TTL_SECONDS
    return f"{expiry}.{_sign(expiry, password)}", expiry


def token_valid(token: str) -> bool:
    password = admin_password()
    if password is None:
        return False
    expiry_text, _, signature = token.partition(".")
    if not expiry_text.isdigit() or int(expiry_text) < time.time():
        return False
    return hmac.compare_digest(signature, _sign(int(expiry_text), password))


def require_admin(authorization: str | None = Header(default=None)) -> None:
    """FastAPI dependency for every admin-only endpoint."""
    if admin_password() is None:
        return
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token_valid(token):
        raise HTTPException(
            status_code=401,
            detail="Admin sign-in required",
            headers={"WWW-Authenticate": "Bearer"},
        )
