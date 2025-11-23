"""Message classes for agent communication."""

from typing import Dict, Any, Optional
from datetime import datetime


class Message:
    """Represents a message in agent communication.

    Simplified version inspired by CAMEL's BaseMessage.
    """

    def __init__(
        self,
        role: str,
        content: str,
        metadata: Optional[Dict[str, Any]] = None
    ):
        """Initialize a message.

        Args:
            role: The role of the message sender (system/user/assistant)
            content: The message content
            metadata: Optional metadata about the message
        """
        self.role = role
        self.content = content
        self.metadata = metadata or {}
        self.timestamp = datetime.now().isoformat()

    def to_dict(self) -> Dict[str, Any]:
        """Convert message to dictionary format."""
        return {
            "role": self.role,
            "content": self.content,
            "metadata": self.metadata,
            "timestamp": self.timestamp
        }

    def to_openai_format(self) -> Dict[str, str]:
        """Convert to OpenAI API message format."""
        return {
            "role": self.role,
            "content": self.content
        }

    @classmethod
    def make_system_message(cls, content: str, **kwargs) -> "Message":
        """Create a system message."""
        return cls(role="system", content=content, metadata=kwargs)

    @classmethod
    def make_user_message(cls, content: str, **kwargs) -> "Message":
        """Create a user message."""
        return cls(role="user", content=content, metadata=kwargs)

    @classmethod
    def make_assistant_message(cls, content: str, **kwargs) -> "Message":
        """Create an assistant message."""
        return cls(role="assistant", content=content, metadata=kwargs)

    def __str__(self) -> str:
        return f"Message(role={self.role}, content={self.content[:50]}...)"

    def __repr__(self) -> str:
        return self.__str__()
