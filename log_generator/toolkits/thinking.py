"""ThinkingToolkit for ReAct reasoning patterns."""

from .base import BaseTool, BaseToolkit


class ThinkingToolkit(BaseToolkit):
    """Toolkit for reasoning and thinking operations.

    Provides tools for ReAct pattern: plan, think, contemplate, critique, synthesize, reflect.
    These are meta-cognitive tools that help agents reason about their actions.
    """

    def _register_tools(self):
        """Register thinking tools."""
        self.tools = {
            "plan": BaseTool(
                name="plan",
                description="Create a step-by-step plan for solving the task",
                func=self._plan
            ),
            "think": BaseTool(
                name="think",
                description="Think about the current situation and analyze information",
                func=self._think
            ),
            "contemplate": BaseTool(
                name="contemplate",
                description="Deeply consider and reflect on complex aspects",
                func=self._contemplate
            ),
            "critique": BaseTool(
                name="critique",
                description="Critically analyze and evaluate the current approach or results",
                func=self._critique
            ),
            "synthesize": BaseTool(
                name="synthesize",
                description="Combine and integrate information from multiple sources",
                func=self._synthesize
            ),
            "reflect": BaseTool(
                name="reflect",
                description="Reflect on the process and outcomes, identify lessons learned",
                func=self._reflect
            ),
        }

    def _plan(self, task: str) -> str:
        """Generate a plan."""
        return f"Planning approach for: {task}"

    def _think(self, thought: str) -> str:
        """Process a thought."""
        return f"Thinking: {thought}"

    def _contemplate(self, topic: str) -> str:
        """Deep contemplation."""
        return f"Contemplating: {topic}"

    def _critique(self, subject: str) -> str:
        """Critique something."""
        return f"Critiquing: {subject}"

    def _synthesize(self, information: str) -> str:
        """Synthesize information."""
        return f"Synthesizing: {information}"

    def _reflect(self, experience: str) -> str:
        """Reflect on experience."""
        return f"Reflecting on: {experience}"

    def execute_thinking(self, tool_name: str, input_text: str) -> dict:
        """Execute a thinking tool.

        Args:
            tool_name: Name of the thinking tool
            input_text: Input for the tool

        Returns:
            Dictionary with execution result
        """
        if tool_name not in self.tools:
            return {
                "success": False,
                "error": f"Unknown thinking tool: {tool_name}",
                "tool_name": tool_name
            }

        tool = self.tools[tool_name]
        return tool.execute(input_text)
