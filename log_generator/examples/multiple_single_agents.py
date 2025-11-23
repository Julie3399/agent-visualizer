#!/usr/bin/env python3
"""
Multiple Single Agents Example: Berlin Electric Scooter Market Analysis (Standalone Version)

This is a standalone version adapted from CAMEL's multiple_single_agents.py
It demonstrates the Workforce pattern where multiple specialized agents collaborate:
1. Research Specialist - gathers information
2. Business Analyst - analyzes findings
3. Report Writer - creates final report

Original file: examples/workforce/multiple_single_agents.py
Adapted to work with the standalone log_generator framework.
"""

import json
import os
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from log_generator.workflows import SimpleWorkforce
from log_generator.toolkits import SearchToolkit


def print_header():
    """Print a formatted header for the analysis."""
    print("\n" + "=" * 80)
    print("👥 Workforce Pattern: Berlin Electric Scooter Market Analysis")
    print("=" * 80)
    print("\n📋 Team Structure:")
    print("   • Research Specialist - Information gathering with search tools")
    print("   • Business Analyst - Analysis and insights")
    print("   • Report Writer - Final report synthesis")
    print("=" * 80 + "\n")


def main():
    """Main function to run the workforce collaboration."""

    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ Error: OPENAI_API_KEY environment variable not set")
        print("   This is a demo version - we'll generate a mock log instead")
        print("   For real execution, set: export OPENAI_API_KEY='your-key-here'")
        generate_mock_log()
        return

    print_header()

    # Create workforce
    workforce = SimpleWorkforce(workforce_id="4554093280")

    print("📋 Creating specialized workers...\n")

    # 1. Research Specialist with search tools
    print("   ✅ Research Specialist")
    workforce.create_worker(
        role="Research Specialist",
        system_message="""You are a research specialist who excels at finding and
gathering information from the web. Focus on collecting accurate, up-to-date
market data and competitive intelligence.""",
        worker_id="aa1e96b2-c76a-442b-a063-f2465c04bd48",
        tools=[SearchToolkit().search_wiki]
    )

    # 2. Business Analyst
    print("   ✅ Business Analyst")
    workforce.create_worker(
        role="Business Analyst",
        system_message="""You are an expert business analyst. Your job is
to analyze research findings, identify key insights, opportunities, and challenges.
Provide strategic recommendations based on data.""",
        worker_id="3ab62b1a-a3f8-40d7-ab95-539bdfdacd53"
    )

    # 3. Report Writer
    print("   ✅ Report Writer")
    workforce.create_worker(
        role="Report Writer",
        system_message="""You are a professional report writer. You take
analytical insights and synthesize them into a clear, concise, and
well-structured final report. Use markdown formatting.""",
        worker_id="b4b9bb69-785f-4a09-b195-ca602df9dd3e"
    )

    print("\n📋 Creating main task and subtasks...\n")

    # Main task
    main_task_description = """Conduct a comprehensive market analysis for launching a new electric scooter in Berlin. The analysis should cover: 1. Current market size and key competitors. 2. Target audience and their preferences. 3. Local regulations and potential challenges. Finally, synthesize all findings into a summary report."""

    workforce.add_task(
        description=main_task_description,
        task_id="0",
        task_type="main"
    )

    # Subtask 0.1 - Market Size and Competitors
    print("   ✅ Subtask 0.1: Market size and competitor research")
    workforce.add_task(
        description="""Research the current market size for electric scooters in Berlin and identify the key competitors in this market. Provide a detailed list of competitors with their estimated market share percentages and an overview of the total market size expressed in numeric terms. Deliver a structured report containing these data points.""",
        task_id="0.1",
        parent_task_id="0",
        task_type="research"
    )

    # Subtask 0.2 - Target Audience
    print("   ✅ Subtask 0.2: Target audience profiling")
    workforce.add_task(
        description="""Identify and describe the target audience segments for electric scooters in Berlin. This description should include demographic information such as age, gender, income level, and lifestyle, as well as their preferences related to electric scooter usage, desired features, and acceptable pricing ranges. Deliver a detailed profile document outlining these audience segments and their preferences.""",
        task_id="0.2",
        parent_task_id="0",
        task_type="research"
    )

    # Subtask 0.3 - Regulations and Challenges
    print("   ✅ Subtask 0.3: Regulatory analysis")
    workforce.add_task(
        description="""Research local regulations and potential challenges related to launching and operating an electric scooter business in Berlin. This should include relevant laws, required permits, operating restrictions, safety regulations, and any known market barriers or challenges. Provide a comprehensive report listing these regulatory factors and challenges.""",
        task_id="0.3",
        parent_task_id="0",
        task_type="research"
    )

    # Subtask 0.4 - Final Report Synthesis
    print("   ✅ Subtask 0.4: Report synthesis (depends on 0.1, 0.2, 0.3)")
    workforce.add_task(
        description="""Compile a comprehensive summary report synthesizing the findings from the market size and competitor analysis, target audience profiling, and local regulation research regarding the launch of a new electric scooter in Berlin. The report should be well-structured, clear, and use markdown format. It must include actionable insights suitable for strategic decision-making about the product launch.""",
        task_id="0.4",
        parent_task_id="0",
        task_type="reporting",
        dependencies=["0.1", "0.2", "0.3"]
    )

    print("\n" + "=" * 80)
    print("🚀 Running workforce collaboration...")
    print("=" * 80 + "\n")

    # Run workforce
    workforce.run()

    print("\n" + "=" * 80)
    print("📊 WORKFORCE COLLABORATION COMPLETE")
    print("=" * 80)

    # Display workforce KPIs
    print("\n📈 Workforce KPIs:")
    kpis = workforce.get_kpis()
    for key, value in kpis.items():
        print(f"   • {key}: {value}")

    # Save logs to JSON file
    output_path = "multiple_single_agents_logs.json"
    workforce.dump_logs(output_path)

    print(f"\n✅ Collaboration Complete!")
    print(f"📄 Detailed logs saved to: {output_path}")
    print("\n📊 Log Tree:")
    print(workforce.get_log_tree())
    print("=" * 80 + "\n")


def generate_mock_log():
    """Generate a mock log file for demonstration purposes."""
    print("\n📝 Generating mock log file...")

    # Read the existing log as template
    template_path = Path(__file__).parent.parent.parent.parent / "multiple_single_agents_logs.json"

    if template_path.exists():
        with open(template_path, 'r', encoding='utf-8') as f:
            mock_data = json.load(f)

        output_path = "multiple_single_agents_logs_standalone.json"
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(mock_data, f, indent=2, ensure_ascii=False)

        print(f"✅ Mock log generated: {output_path}")
        print("   This demonstrates the expected log format.")
    else:
        print("❌ Template log file not found")


if __name__ == "__main__":
    main()
