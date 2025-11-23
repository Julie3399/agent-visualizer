# Log Generator Examples

This directory contains example scripts for generating agent workflow logs compatible with the Agent Visualizer.

## Available Examples

### 1. ReAct Pattern Examples

#### `generate_react_log.py` (Basic Example)
A simple ReAct pattern demonstration with basic reasoning steps.

```bash
cd agent-visualizer/log_generator
python examples/generate_react_log.py
```

#### `apple_analysis_react.py` (Advanced Example)
**Adapted from:** `examples/external_tools/apple_analysis_react.py`

A comprehensive Apple Inc. investment analysis using the ReAct (Reasoning + Acting) pattern. This example demonstrates:
- Complex multi-step reasoning workflow
- Think → Act → Think → Act cycles
- Integration of multiple toolkits (Thinking, Search, Math)
- Realistic agent decision-making process

**Features:**
- 🧠 **Reasoning Steps:** 15 thinking operations (plan, think, contemplate, critique, synthesize, reflect)
- ⚡ **Action Steps:** 4 search operations (with fallback handling)
- 📊 **Total Cycles:** ~19 tool calls demonstrating full ReAct loop
- 📝 **Output:** Compatible with Agent Visualizer's reasoning visualization

```bash
cd agent-visualizer/log_generator
python examples/apple_analysis_react.py
```

**Output:** `apple_analysis_react_logs.json`

---

### 2. Workforce Pattern Examples

#### `generate_workforce_log.py` (Basic Example)
A simple workforce collaboration demonstration with task dependencies.

```bash
cd agent-visualizer/log_generator
python examples/generate_workforce_log.py
```

#### `multiple_single_agents.py` (Advanced Example)
**Adapted from:** `examples/workforce/multiple_single_agents.py`

A Berlin electric scooter market analysis using multiple specialized agents. This example demonstrates:
- Multi-agent collaboration
- Task decomposition and dependencies
- Specialized worker roles
- Complex workflow orchestration

**Team Structure:**
- 🔍 **Research Specialist** - Gathers market data with search tools
- 📊 **Business Analyst** - Analyzes findings and identifies insights
- ✍️ **Report Writer** - Synthesizes final comprehensive report

**Workflow:**
1. Task 0.1: Research market size and competitors
2. Task 0.2: Profile target audience segments
3. Task 0.3: Analyze local regulations
4. Task 0.4: Synthesize final report (depends on 0.1, 0.2, 0.3)

```bash
cd agent-visualizer/log_generator
python examples/multiple_single_agents.py
```

**Output:** `multiple_single_agents_logs.json`

---

## Standalone vs Original CAMEL Files

These examples are **standalone versions** adapted from the original CAMEL framework:

| Feature | Original CAMEL | Standalone Version |
|---------|----------------|-------------------|
| **Dependencies** | Requires full CAMEL installation | Self-contained in `log_generator/` |
| **Imports** | `from camel.agents import ChatAgent` | `from log_generator.workflows import ReActAgent` |
| **Models** | `ModelFactory.create()` | Simplified model initialization |
| **Tools** | CAMEL toolkit classes | Mock/simplified toolkit implementations |
| **Purpose** | Production use with real AI | Log generation and visualization demos |

## Environment Setup

### For Mock Log Generation (No API Key Required)
Both examples will generate mock logs based on the original template files if no API key is set:

```bash
python examples/apple_analysis_react.py
# Generates: apple_analysis_react_logs_standalone.json

python examples/multiple_single_agents.py
# Generates: multiple_single_agents_logs_standalone.json
```

### For Real Execution (Requires OpenAI API Key)
```bash
export OPENAI_API_KEY='your-key-here'
python examples/apple_analysis_react.py
```

## Viewing Results

Load the generated JSON files in the Agent Visualizer:

1. Start the Agent Visualizer:
   ```bash
   cd agent-visualizer
   npm run dev
   ```

2. Upload the generated log file through the web interface

3. Explore the visualization:
   - **ReAct logs**: View reasoning flow and decision-making process
   - **Workforce logs**: See task dependencies and agent collaboration

## File Structure

```
examples/
├── README.md                        # This file
├── generate_react_log.py            # Basic ReAct example
├── generate_workforce_log.py        # Basic Workforce example
├── apple_analysis_react.py          # Advanced ReAct (from CAMEL)
└── multiple_single_agents.py        # Advanced Workforce (from CAMEL)
```

## Original CAMEL Files

The advanced examples are adapted from these original CAMEL files:

- **Apple Analysis ReAct**: `camel/examples/external_tools/apple_analysis_react.py`
- **Multiple Single Agents**: `camel/examples/workforce/multiple_single_agents.py`

These standalone versions maintain the same workflow logic and output format while using the simplified `log_generator` framework instead of the full CAMEL installation.

## Customization

You can modify these examples to create your own agent workflows:

1. **Adjust reasoning steps** in `apple_analysis_react.py` to change the analysis flow
2. **Add/remove workers** in `multiple_single_agents.py` to change team structure
3. **Modify task dependencies** to create different workflow patterns
4. **Change system messages** to alter agent behavior and expertise

## Troubleshooting

**Issue:** `ModuleNotFoundError: No module named 'log_generator'`

**Solution:** Make sure you're running from the correct directory:
```bash
cd agent-visualizer/log_generator
python examples/apple_analysis_react.py
```

**Issue:** Mock logs are generated instead of real execution

**Solution:** Set your OpenAI API key:
```bash
export OPENAI_API_KEY='sk-...'
```

**Issue:** Generated log doesn't match expected format

**Solution:** Check that the template files exist in the project root:
- `apple_analysis_react_logs.json`
- `multiple_single_agents_logs.json`
