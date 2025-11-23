"""Log generator for workflow events."""

import json
from typing import List, Dict, Any
from pathlib import Path


class LogGenerator:
    """Generates and manages workflow event logs."""

    def __init__(self):
        """Initialize the log generator."""
        self.events: List[Dict[str, Any]] = []

    def log_event(self, event: Dict[str, Any]):
        """Add an event to the log.

        Args:
            event: Event dictionary with required fields
        """
        self.events.append(event)

    def clear(self):
        """Clear all logged events."""
        self.events = []

    def get_events(self) -> List[Dict[str, Any]]:
        """Get all logged events.

        Returns:
            List of event dictionaries
        """
        return self.events.copy()

    def dump_to_file(self, filepath: str):
        """Save events to a JSON file.

        Args:
            filepath: Path to save the log file
        """
        filepath = Path(filepath)
        filepath.parent.mkdir(parents=True, exist_ok=True)

        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(self.events, f, indent=2, ensure_ascii=False)

        print(f"✅ Log saved to: {filepath}")
        print(f"   Total events: {len(self.events)}")

    def load_from_file(self, filepath: str):
        """Load events from a JSON file.

        Args:
            filepath: Path to the log file
        """
        with open(filepath, 'r', encoding='utf-8') as f:
            self.events = json.load(f)

        print(f"✅ Log loaded from: {filepath}")
        print(f"   Total events: {len(self.events)}")

    def __len__(self) -> int:
        return len(self.events)

    def __str__(self) -> str:
        return f"LogGenerator(events={len(self.events)})"

    def __repr__(self) -> str:
        return self.__str__()
