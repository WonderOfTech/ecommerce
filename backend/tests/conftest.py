import pytest


@pytest.fixture(autouse=True)
def no_admin_password_from_shell(monkeypatch):
    """Tests start with admin sign-in off, whatever the shell has set."""
    monkeypatch.delenv("ADMIN_PASSWORD", raising=False)
    monkeypatch.delenv("REQUIRE_ADMIN_PASSWORD", raising=False)
