"""ReAct Agent for reasoning + acting pattern."""

from typing import List, Dict, Any, Optional
from datetime import datetime

from ..core.agent import SimpleChatAgent
from ..toolkits.base import BaseToolkit
from ..toolkits.thinking import ThinkingToolkit


class ReActAgent:
    """ReAct (Reasoning + Acting) pattern agent.

    Combines reasoning (thinking) with actions (tool use).
    """

    def __init__(
        self,
        task: str,
        model: str = "gpt-4o-mini",
        agent_id: Optional[str] = None
    ):
        """Initialize ReAct agent.

        Args:
            task: Main task description
            model: OpenAI model to use
            agent_id: Unique agent identifier
        """
        self.task = task
        self.agent_id = agent_id or "react-agent"
        self.tool_calls: List[Dict[str, Any]] = []
        self.toolkits: List[str] = []

        # Create agent with ReAct-oriented system message
        system_message = f"""You are a ReAct agent working on the following task:
{task}

You have access to thinking tools (plan, think, contemplate, critique, synthesize, reflect)
and action tools. Use reasoning to break down the task and plan your actions."""

        self.agent = SimpleChatAgent(
            system_message=system_message,
            model=model,
            agent_id=self.agent_id
        )

        # Default toolkits
        self.thinking_toolkit = ThinkingToolkit()
        self.toolkits.append("ThinkingToolkit")

    def add_toolkit(self, toolkit: BaseToolkit):
        """Add a toolkit to the agent.

        Args:
            toolkit: Toolkit to add
        """
        toolkit_name = toolkit.__class__.__name__
        if toolkit_name not in self.toolkits:
            self.toolkits.append(toolkit_name)
        print(f"✅ Added toolkit: {toolkit_name}")

    def execute_thinking_step(self, tool_name: str, input_text: str) -> Dict[str, Any]:
        """Execute a thinking tool.

        Args:
            tool_name: Thinking tool name
            input_text: Input for the tool

        Returns:
            Tool execution result
        """
        result = self.thinking_toolkit.execute_thinking(tool_name, input_text)

        # Log tool call
        tool_call = {
            "index": len(self.tool_calls),
            "tool_name": tool_name,
            "input": input_text,
            "result": result.get("result", result.get("error", "")),
            "timestamp": datetime.now().isoformat()
        }
        self.tool_calls.append(tool_call)

        return result

    def run_with_thinking(self, steps: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
        """Run the agent with predefined thinking steps.

        Args:
            steps: List of thinking steps (optional)
                   Each step is a dict with 'tool' and 'input' keys

        Returns:
            Execution log
        """
        print(f"\n🚀 Running ReAct Agent on task: {self.task}")

        # If no steps provided, use default reasoning pattern
        if not steps:
            steps = [
                {"tool": "plan", "input": f"Create a plan for: {self.task}"},
                {"tool": "think", "input": "Analyze the requirements"},
                {"tool": "contemplate", "input": "Consider different approaches"},
                {"tool": "synthesize", "input": "Combine insights"},
                {"tool": "reflect", "input": "Review the solution"}
            ]

        # Execute each thinking step
        for step in steps:
            tool = step["tool"]
            input_text = step["input"]
            print(f"🧠 {tool}: {input_text[:50]}...")
            self.execute_thinking_step(tool, input_text)

        print(f"\n✅ Completed {len(self.tool_calls)} reasoning steps")

        return {
            "task": self.task,
            "toolkits": self.toolkits,
            "tool_calls": self.tool_calls,
            "agent_id": self.agent_id
        }

    def dump_logs(self, filepath: str):
        """Save ReAct logs to file.

        Args:
            filepath: Path to save logs
        """
        import json
        from pathlib import Path

        log_data = {
            "task": self.task,
            "toolkits": self.toolkits,
            "tool_calls": self.tool_calls,
            "agent_id": self.agent_id,
            "total_steps": len(self.tool_calls),
            "timestamp": datetime.now().isoformat()
        }

        filepath = Path(filepath)
        filepath.parent.mkdir(parents=True, exist_ok=True)

        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(log_data, f, indent=2, ensure_ascii=False)

        print(f"✅ ReAct log saved to: {filepath}")
        print(f"   Total tool calls: {len(self.tool_calls)}")
