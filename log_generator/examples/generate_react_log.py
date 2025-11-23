#!/usr/bin/env python3
"""
Example: Generate a ReAct log compatible with Agent Visualizer.

This demonstrates how to create a reasoning-based agent log using ReActAgent.
"""

import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from log_generator.workflows import ReActAgent
from log_generator.toolkits import ThinkingToolkit, SearchToolkit, MathToolkit


def main():
    """Generate a ReAct reasoning log."""

    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ Error: OPENAI_API_KEY environment variable not set")
        print("   Please set it with: export OPENAI_API_KEY='your-key-here'")
        sys.exit(1)

    print("=" * 60)
    print("  ReAct Log Generator Example")
    print("=" * 60)

    # Define the task
    task = "Analyze Apple Inc.'s recent stock performance and provide investment insights"

    # Create ReAct agent
    agent = ReActAgent(
        task=task,
        model="gpt-4o-mini",
        agent_id="react-demo-001"
    )

    # Add additional toolkits
    print("\n📋 Adding toolkits...")
    agent.add_toolkit(SearchToolkit())
    agent.add_toolkit(MathToolkit())

    # Define reasoning steps
    reasoning_steps = [
        {"tool": "plan", "input": "Create a structured plan for analyzing Apple stock performance"},
        {"tool": "think", "input": "What key metrics should we consider for stock analysis?"},
        {"tool": "contemplate", "input": "How do recent market conditions affect tech stocks?"},
        {"tool": "think", "input": "Analyze Apple's revenue trends and product lineup"},
        {"tool": "critique", "input": "What are the potential risks and challenges for Apple?"},
        {"tool": "synthesize", "input": "Combine all insights about Apple's performance"},
        {"tool": "think", "input": "What investment recommendation can we make?"},
        {"tool": "reflect", "input": "Review our analysis process and conclusions"}
    ]

    # Run agent with thinking
    print("\n" + "=" * 60)
    result = agent.run_with_thinking(steps=reasoning_steps)

    # Save logs
    output_path = "src/data/generated_react_log.json"
    agent.dump_logs(output_path)

    print("\n" + "=" * 60)
    print(f"✅ Done! View the log at: {output_path}")
    print("   Load it in Agent Visualizer to see the reasoning process!")
    print("=" * 60)


if __name__ == "__main__":
    main()
