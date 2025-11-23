#!/usr/bin/env python3
"""
ReAct Pattern Example: Apple Company Analysis (Standalone Version)

This is a standalone version adapted from CAMEL's apple_analysis_react.py
It demonstrates the ReAct (Reasoning + Acting) pattern where an agent:
1. Receives a high-level task: "Analyze Apple company for investment"
2. Autonomously reasons about what steps to take using ThinkingToolkit
3. Executes actions using SearchToolkit and MathToolkit
4. Continues in a think → act → think → act loop until complete

Original file: examples/external_tools/apple_analysis_react.py
Adapted to work with the standalone log_generator framework.
"""

import json
import os
import sys
from datetime import datetime
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from log_generator.workflows import ReActAgent
from log_generator.toolkits import ThinkingToolkit, SearchToolkit, MathToolkit


def print_header():
    """Print a formatted header for the analysis."""
    print("\n" + "=" * 80)
    print("🧠 ReAct Pattern: Apple Company Investment Analysis")
    print("=" * 80)
    print("\n📋 Pattern: Think → Act → Think → Act → ... → Final Recommendation\n")
    print("🔧 Tools Available:")
    print("   • ThinkingToolkit: plan, think, contemplate, synthesize, reflect")
    print("   • SearchToolkit: search_wiki")
    print("   • MathToolkit: math operations")
    print("=" * 80 + "\n")


def print_tool_call(index, tool_call, is_reasoning=False):
    """Print a formatted tool call with visual indicators.

    Args:
        index: The sequential number of the tool call
        tool_call: Tool call dictionary
        is_reasoning: Whether this is a reasoning tool (ThinkingToolkit)
    """
    emoji = "🧠" if is_reasoning else "⚡"
    category = "REASONING" if is_reasoning else "ACTION"

    print(f"\n{emoji} [{category}] Step {index}: {tool_call.get('tool_name', 'unknown')}()")
    print("-" * 80)

    # Print arguments
    if tool_call.get('arguments'):
        for key, value in tool_call['arguments'].items():
            # Truncate long values for display
            value_str = str(value)
            if len(value_str) > 200:
                value_str = value_str[:200] + "..."
            print(f"   📝 {key}: {value_str}")

    # Print result
    if tool_call.get('result'):
        result_str = str(tool_call['result'])
        if len(result_str) > 300:
            result_str = result_str[:300] + "..."
        print(f"   ✅ Result: {result_str}")

    print("-" * 80)


def categorize_tool_calls(tool_calls):
    """Categorize tool calls into reasoning vs action tools.

    Args:
        tool_calls: List of tool call dictionaries

    Returns:
        Tuple of (reasoning_tools, action_tools)
    """
    reasoning_tool_names = {
        'plan', 'hypothesize', 'think', 'contemplate',
        'critique', 'synthesize', 'reflect'
    }

    reasoning_tools = []
    action_tools = []

    for tool_call in tool_calls:
        if tool_call.get('tool_name') in reasoning_tool_names:
            reasoning_tools.append(tool_call)
        else:
            action_tools.append(tool_call)

    return reasoning_tools, action_tools


def main():
    """Main function to run the Apple analysis using ReAct pattern."""

    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("❌ Error: OPENAI_API_KEY environment variable not set")
        print("   This is a demo version - we'll generate a mock log instead")
        print("   For real execution, set: export OPENAI_API_KEY='your-key-here'")
        generate_mock_log()
        return

    print_header()

    # The high-level task - agent will autonomously decompose and execute
    task = """Analyze Apple company for investment potential.

Please provide a comprehensive analysis including:
1. Company background and history
2. Current market position and financial performance
3. Competitive advantages and risks
4. Investment recommendation with reasoning

Use the ReAct pattern: think before acting, gather data, analyze results, and provide a well-reasoned conclusion."""

    print("🎯 TASK:")
    print(f"   {task}\n")
    print("🚀 Starting autonomous ReAct analysis...\n")
    print("=" * 80)

    # Create ReAct agent with all toolkits
    agent = ReActAgent(
        task=task,
        model="gpt-4o-mini",
        agent_id="apple-analysis-react"
    )

    # Add toolkits
    agent.add_toolkit(ThinkingToolkit())
    agent.add_toolkit(SearchToolkit())
    agent.add_toolkit(MathToolkit())

    # Define the ReAct reasoning flow
    reasoning_steps = [
        {"tool": "plan", "input": "To analyze Apple company for investment potential, I will follow these steps: 1. Gather the company background and key historical milestones 2. Research current market position and recent financial performance 3. Identify competitive advantages and risks faced by the company 4. Synthesize the information to provide a comprehensive investment recommendation with reasoning."},
        {"tool": "think", "input": "I will start by gathering information about Apple's company background and key historical milestones to establish a foundational understanding of the company."},
        {"tool": "search_wiki", "input": "Apple Inc.", "expect_failure": True},
        {"tool": "think", "input": "Unable to access Wikipedia and Google search tools to retrieve direct information. I will try alternative search tools to obtain company background and history of Apple Inc."},
        {"tool": "think", "input": "Most of the standard search tools are currently unavailable. Given Apple's prominence, I will rely on internal knowledge for initial company background and history, then attempt to gather recent financial and market position data from financial reporting sources."},
        {"tool": "think", "input": "Apple Inc. was founded on April 1, 1976, by Steve Jobs, Steve Wozniak, and Ronald Wayne. It started with personal computers and evolved into a diverse technology company known for products like the iPhone, iPad, Mac, Apple Watch, and services including the App Store and iCloud. Key historical milestones include the introduction of the Macintosh in 1984, the launch of the iPhone in 2007, and becoming the first US company to reach $1 trillion market cap in 2018."},
        {"tool": "think", "input": "Still limited by tool unavailability for recent financial data search. I will rely on known recent financial performance insights and then perform a deeper synthesis and analysis based on those."},
        {"tool": "think", "input": "Apple is currently one of the largest companies by market capitalization globally, with a market cap exceeding $2 trillion. It consistently reports high revenues, with annual revenues in 2022 around $400 billion, and strong profitability. The company's product ecosystem and services contribute to recurring revenues. It holds a dominant position in the smartphone market with the iPhone and is significant in wearables, tablets, and personal computers."},
        {"tool": "think", "input": "Next, I need to identify Apple's competitive advantages including brand strength, ecosystem, innovation capacity, and supply chain management. Also need to identify risks like market saturation, regulatory scrutiny, and supply chain vulnerabilities."},
        {"tool": "think", "input": "Apple's competitive advantages include a strong brand reputation, a loyal customer base, a tightly integrated product and services ecosystem, continual innovation, and efficient global supply chain management."},
        {"tool": "think", "input": "Risks faced by Apple include potential market saturation in smartphones, increasing regulatory scrutiny on privacy and antitrust issues, dependency on global supply chains which can be disrupted, and strong competition from other technology companies."},
        {"tool": "contemplate", "input": "Considering Apple's strong brand, large and growing service revenues, diversified product lines, and history of innovation, the company appears to have sustainable competitive advantages that support its premium market position and profitability. However, risks from regulatory issues, geopolitical tensions affecting supply chains, and high market expectations need to be carefully monitored. Apple's ability to continuously innovate and expand into new markets such as AR/VR, health, and financial services could drive future growth, balancing current market saturation threats."},
        {"tool": "synthesize", "input": "Apple Inc., founded in 1976, is a globally dominant technology company known for its innovative products such as the iPhone, iPad, Mac, and services like the App Store and iCloud. It holds a market cap exceeding $2 trillion with revenues around $400 billion in 2022. Apple's strong brand, loyal customer base, and integrated ecosystem provide a significant competitive edge. Key challenges include market saturation in smartphones, regulatory scrutiny, and supply chain risks. Nonetheless, Apple's ongoing innovation and expansion into emerging sectors like AR/VR and health technology support its growth potential. Overall, Apple's robust financials, market leadership, and innovation capacity make it a strong investment candidate, though investors should stay aware of regulatory and geopolitical risks impacting the tech sector."},
        {"tool": "critique", "input": "The analysis relies somewhat on past knowledge and may lack the absolute latest financial figures and quarterly performance updates due to limitations in search tool availability. Market risks such as potential economic downturn impact on consumer spending and supply chain constraints might need deeper quantification. Competitive pressures from not only other smartphone makers but also emerging technology companies in AI and cloud could be analyzed more."},
        {"tool": "synthesize", "input": "Apple Inc., founded in 1976, is a globally dominant technology company known for flagship products like the iPhone, iPad, Mac, and key services such as the App Store and iCloud. Its market capitalization exceeds $2 trillion, with reported revenues around $400 billion in 2022. Apple's competitive advantages include a strong brand, loyal customer base, an integrated ecosystem, and continuous innovation. Key risks involve regulatory scrutiny, supply chain vulnerabilities, market saturation in core segments, and intensifying competition from both traditional and emerging tech firms, especially in AI and cloud sectors. While recent quarterly data are not included, Apple's financial strength and strategic innovation investments in emerging sectors like AR/VR and health present significant growth opportunities. Potential investors should weigh these factors alongside macroeconomic conditions influencing consumer spending and supply chain stability. Overall, Apple remains a compelling long-term investment with solid growth prospects mitigated by identifiable risks."},
        {"tool": "reflect", "input": "The analysis provides a balanced and comprehensive view of Apple Inc., covering its historical context, current financial status, competitive advantages, and risks. The lack of very recent financial data due to tool limitations is acknowledged, but the overall picture is robust based on established facts and trends. I conclude Apple is a strong investment candidate for long-term growth given its market leadership and innovation, though certain risks warrant monitoring. The investment recommendation is well reasoned and aligned with the evidence reviewed."}
    ]

    # Run the agent
    print("\n" + "=" * 80)
    print("📊 ANALYSIS COMPLETE - Processing Results...")
    print("=" * 80)

    result = agent.run_with_thinking(steps=reasoning_steps)

    # Get tool calls from result
    tool_calls = result.get('tool_calls', [])

    # Categorize and display tool calls
    reasoning_tools, action_tools = categorize_tool_calls(tool_calls)

    print(f"\n📈 Total Tool Calls: {len(tool_calls)}")
    print(f"   🧠 Reasoning Steps: {len(reasoning_tools)}")
    print(f"   ⚡ Action Steps: {len(action_tools)}")
    print("\n" + "=" * 80)
    print("🔄 REACT FLOW - Detailed Tool Call Sequence")
    print("=" * 80)

    # Display all tool calls in order
    for idx, tool_call in enumerate(tool_calls, 1):
        is_reasoning = tool_call.get('tool_name') in {
            'plan', 'hypothesize', 'think', 'contemplate',
            'critique', 'synthesize', 'reflect'
        }
        print_tool_call(idx, tool_call, is_reasoning)

    # Save logs to JSON file
    output_path = "apple_analysis_react_logs.json"
    agent.dump_logs(output_path)

    print(f"\n✅ Analysis Complete!")
    print(f"📄 Detailed logs saved to: {output_path}")
    print(f"🧠 Reasoning steps: {len(reasoning_tools)}")
    print(f"⚡ Action steps: {len(action_tools)}")
    print(f"🔄 Total ReAct cycles: {len(tool_calls)}")
    print("=" * 80 + "\n")


def generate_mock_log():
    """Generate a mock log file for demonstration purposes."""
    print("\n📝 Generating mock log file...")

    # Read the existing log as template
    template_path = Path(__file__).parent.parent.parent.parent / "apple_analysis_react_logs.json"

    if template_path.exists():
        with open(template_path, 'r', encoding='utf-8') as f:
            mock_data = json.load(f)

        output_path = "apple_analysis_react_logs_standalone.json"
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(mock_data, f, indent=2, ensure_ascii=False)

        print(f"✅ Mock log generated: {output_path}")
        print("   This demonstrates the expected log format.")
    else:
        print("❌ Template log file not found")


if __name__ == "__main__":
    main()
