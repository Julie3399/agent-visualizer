#!/usr/bin/env python3
"""
Example: Generate a Workforce log compatible with Agent Visualizer.

This demonstrates how to create a multi-agent workflow log using SimpleWorkforce.
"""

import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from log_generator.workflows import SimpleWorkforce


def main():
    """Generate a workforce collaboration log."""

    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ Error: OPENAI_API_KEY environment variable not set")
        print("   Please set it with: export OPENAI_API_KEY='your-key-here'")
        sys.exit(1)

    print("=" * 60)
    print("  Workforce Log Generator Example")
    print("=" * 60)

    # Create workforce
    workforce = SimpleWorkforce(workforce_id="demo-workforce-001")

    # Create specialized workers
    print("\n📋 Creating workers...")

    workforce.create_worker(
        role="Data Researcher",
        system_message="""You are a data researcher specialist.
Your role is to gather and analyze data from various sources.
Provide accurate, well-researched information.""",
        worker_id="researcher-001"
    )

    workforce.create_worker(
        role="Financial Analyst",
        system_message="""You are a financial analyst expert.
Your role is to analyze financial data and provide insights.
Focus on trends, risks, and opportunities.""",
        worker_id="analyst-001"
    )

    workforce.create_worker(
        role="Report Generator",
        system_message="""You are a report generation specialist.
Your role is to synthesize information into clear, actionable reports.
Create well-structured, professional summaries.""",
        worker_id="reporter-001"
    )

    # Create tasks
    print("\n📋 Creating tasks...")

    workforce.add_task(
        description="Research current market trends for tech stocks",
        task_id="task-001",
        task_type="research"
    )

    workforce.add_task(
        description="Analyze the financial performance of major tech companies",
        task_id="task-002",
        task_type="analysis",
        dependencies=["task-001"]
    )

    workforce.add_task(
        description="Generate a comprehensive market analysis report",
        task_id="task-003",
        task_type="reporting",
        dependencies=["task-002"]
    )

    # Run workforce
    print("\n" + "=" * 60)
    workforce.run()

    # Save logs
    output_path = "src/data/generated_workforce_log.json"
    workforce.dump_logs(output_path)

    print("\n" + "=" * 60)
    print(f"✅ Done! View the log at: {output_path}")
    print("   Load it in Agent Visualizer to see the workflow!")
    print("=" * 60)


if __name__ == "__main__":
    main()
