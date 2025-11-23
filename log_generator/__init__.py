"""
Standalone Log Generator for Agent Visualizer

A simplified, independent module extracted from CAMEL framework
for generating multi-agent workflow logs compatible with Agent Visualizer.
"""

__version__ = "1.0.0"

from .core.agent import SimpleChatAgent
from .core.task import Task
from .core.message import Message
from .workflows.workforce import SimpleWorkforce
from .workflows.react import ReActAgent

__all__ = [
    "SimpleChatAgent",
    "Task",
    "Message",
    "SimpleWorkforce",
    "ReActAgent",
]
