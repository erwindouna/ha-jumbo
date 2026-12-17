"""Tests for the translation files of the Jumbo integration."""

import json
from pathlib import Path
from typing import Any

import pytest

INTEGRATION = Path(__file__).parents[1] / "custom_components" / "jumbo"


def _load(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _keys(data: dict[str, Any], prefix: str = "") -> set[str]:
    keys: set[str] = set()
    for key, value in data.items():
        path = f"{prefix}{key}"
        keys |= _keys(value, f"{path}.") if isinstance(value, dict) else {path}
    return keys


def test_english_translation_matches_strings() -> None:
    """Test that the English translation is the same as strings.json."""
    assert _load(INTEGRATION / "translations" / "en.json") == _load(
        INTEGRATION / "strings.json"
    )


@pytest.mark.parametrize("language", ["nl"])
def test_translation_is_complete(language: str) -> None:
    """Test that a translation has the same keys as strings.json."""
    assert _keys(_load(INTEGRATION / "translations" / f"{language}.json")) == _keys(
        _load(INTEGRATION / "strings.json")
    )
