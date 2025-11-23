"""Base classes for toolkits."""

from typing import Any, Dict, Callable, List
from abc import ABC, abstractmethod


class BaseTool:
    """Base class for individual tools."""

    def __init__(self, name: str, description: str, func: Callable):
        """Initialize a tool.

        Args:
            name: Tool name
            description: Tool description
            func: Function to execute
        """
        self.name = name
        self.description = description
        self.func = func

    def execute(self, *args, **kwargs) -> Any:
        """Execute the tool function."""
        try:
            result = self.func(*args, **kwargs)
            return {
                "success": True,
                "result": result,
                "tool_name": self.name
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e),
                "tool_name": self.name
            }

    def __str__(self) -> str:
        return f"Tool({self.name}: {self.description})"


class BaseToolkit(ABC):
    """Base class for toolkits (collections of related tools)."""

    def __init__(self):
        """Initialize the toolkit."""
        self.tools: Dict[str, BaseTool] = {}
        self._register_tools()

    @abstractmethod
    def _register_tools(self):
        """Register tools in this toolkit. Must be implemented by subclasses."""
        pass

    def get_tool(self, name: str) -> BaseTool:
        """Get a tool by name.

        Args:
            name: Tool name

        Returns:
            BaseTool instance

        Raises:
            KeyError: If tool not found
        """
        return self.tools[name]

    def list_tools(self) -> List[str]:
        """List all available tool names.

        Returns:
            List of tool names
        """
        return list(self.tools.keys())

    def get_tools_info(self) -> List[Dict[str, str]]:
        """Get information about all tools.

        Returns:
            List of dictionaries with tool info
        """
        return [
            {"name": tool.name, "description": tool.description}
            for tool in self.tools.values()
        ]

    def __str__(self) -> str:
        return f"{self.__class__.__name__}(tools={len(self.tools)})"

    def __repr__(self) -> str:
        return self.__str__()
