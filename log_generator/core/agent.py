"""Simplified ChatAgent using OpenAI API directly."""

import os
from typing import List, Optional, Dict, Any
from openai import OpenAI

from .message import Message


class SimpleChatAgent:
    """Simplified chat agent using OpenAI API.

    This is a standalone version inspired by CAMEL's ChatAgent,
    but implemented directly with OpenAI SDK without framework dependencies.
    """

    def __init__(
        self,
        system_message: str,
        model: str = "gpt-4o-mini",
        temperature: float = 0.7,
        max_tokens: int = 2000,
        agent_id: Optional[str] = None,
        role_name: Optional[str] = None
    ):
        """Initialize the chat agent.

        Args:
            system_message: System message defining agent behavior
            model: OpenAI model to use
            temperature: Sampling temperature (0-2)
            max_tokens: Maximum tokens in response
            agent_id: Unique agent identifier
            role_name: Human-readable role name
        """
        api_key = os.getenv('OPENAI_API_KEY')
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")

        self.client = OpenAI(api_key=api_key)
        self.model = model
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.agent_id = agent_id or f"agent-{id(self)}"
        self.role_name = role_name or "Assistant"

        # Initialize message history with system message
        self.system_message = Message.make_system_message(system_message)
        self.message_history: List[Message] = [self.system_message]

    def step(self, user_message: str) -> Dict[str, Any]:
        """Process one interaction step.

        Args:
            user_message: User input message

        Returns:
            Dictionary containing:
                - content: Assistant response content
                - message: Full Message object
                - usage: Token usage information
        """
        # Add user message to history
        msg = Message.make_user_message(user_message)
        self.message_history.append(msg)

        # Prepare messages for API call
        messages = [m.to_openai_format() for m in self.message_history]

        # Call OpenAI API
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=self.temperature,
                max_tokens=self.max_tokens
            )

            # Extract response
            assistant_content = response.choices[0].message.content
            usage = {
                "prompt_tokens": response.usage.prompt_tokens,
                "completion_tokens": response.usage.completion_tokens,
                "total_tokens": response.usage.total_tokens
            }

            # Create and store assistant message
            assistant_msg = Message.make_assistant_message(
                assistant_content,
                usage=usage
            )
            self.message_history.append(assistant_msg)

            return {
                "content": assistant_content,
                "message": assistant_msg,
                "usage": usage
            }

        except Exception as e:
            error_msg = f"Error calling OpenAI API: {str(e)}"
            print(f"❌ {error_msg}")
            return {
                "content": error_msg,
                "message": Message.make_assistant_message(error_msg),
                "usage": {"total_tokens": 0},
                "error": str(e)
            }

    def run(self, task_description: str) -> Dict[str, Any]:
        """Run agent on a task (alias for step).

        Args:
            task_description: Description of the task to perform

        Returns:
            Dictionary containing response information
        """
        return self.step(task_description)

    def reset_history(self):
        """Reset message history, keeping only system message."""
        self.message_history = [self.system_message]

    def get_history(self) -> List[Message]:
        """Get message history.

        Returns:
            List of Message objects
        """
        return self.message_history.copy()

    def __str__(self) -> str:
        return f"SimpleChatAgent(id={self.agent_id}, role={self.role_name}, model={self.model})"

    def __repr__(self) -> str:
        return self.__str__()
