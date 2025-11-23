"""
Log analyzer using OpenAI GPT-4 to provide insights on agent workflows.
"""
import json
import os
from typing import List, Dict, Any
from openai import OpenAI


class LogAnalyzer:
    """Analyzes multi-agent workflow logs using GPT-4."""

    def __init__(self):
        """Initialize the analyzer with OpenAI client."""
        api_key = os.getenv('OPENAI_API_KEY')
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")

        self.client = OpenAI(api_key=api_key)
        self.model = "gpt-4o-mini"  # Using mini for faster/cheaper responses

    def _call_openai(self, prompt: str, system_message: str = None) -> str:
        """Helper method to call OpenAI API."""
        messages = []

        if system_message:
            messages.append({"role": "system", "content": system_message})

        messages.append({"role": "user", "content": prompt})

        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            temperature=0.7,
            max_tokens=1500
        )

        return response.choices[0].message.content

    def _extract_key_events(self, log_events: List[Dict[str, Any]]) -> Dict[str, List]:
        """Extract and categorize key events from the log."""
        failures = []
        completions = []
        tasks = []
        workers = []

        for event in log_events:
            # Skip non-dict items (e.g., strings from iterating over dict keys)
            if not isinstance(event, dict):
                continue

            event_type = event.get('event_type', '')

            if event_type == 'task_failed':
                failures.append(event)
            elif event_type == 'task_completed':
                completions.append(event)
            elif event_type == 'task_created':
                tasks.append(event)
            elif event_type == 'worker_created':
                workers.append(event)

        return {
            'failures': failures,
            'completions': completions,
            'tasks': tasks,
            'workers': workers,
        }

    def analyze_log(self, log_events: List[Dict[str, Any]], filename: str) -> Dict[str, Any]:
        """
        Analyze a complete log file and return structured insights.

        Returns:
        {
            "failures": [
                {
                    "question": "Why did task X fail?",
                    "answer": "...",
                    "task_ids": [...]
                }
            ],
            "improvements": [
                {
                    "title": "...",
                    "description": "...",
                    "priority": "high|medium|low"
                }
            ],
            "statistics": {
                "total_tasks": int,
                "completed_tasks": int,
                "failed_tasks": int,
                "total_workers": int,
                "completion_rate": float
            }
        }
        """
        # Handle ReAct log format (dict instead of list)
        if isinstance(log_events, dict):
            # Delegate to ReAct log analyzer
            return self._analyze_react_log(log_events, filename)

        # Extract key events
        categorized = self._extract_key_events(log_events)

        # Generate statistics
        statistics = self._generate_statistics(categorized)

        # Analyze failures
        failures_analysis = self._analyze_failures(categorized, log_events)

        # Generate improvements
        improvements = self._generate_improvements(categorized, log_events)

        return {
            'failures': failures_analysis,
            'improvements': improvements,
            'statistics': statistics,
        }

    def _generate_statistics(self, categorized: Dict[str, List]) -> Dict[str, Any]:
        """Generate statistics from categorized events."""
        total_tasks = len(categorized['tasks'])
        completed = len(categorized['completions'])
        failed = len(categorized['failures'])
        workers = len(categorized['workers'])

        completion_rate = (completed / total_tasks * 100) if total_tasks > 0 else 0

        return {
            'total_tasks': total_tasks,
            'completed_tasks': completed,
            'failed_tasks': failed,
            'total_workers': workers,
            'completion_rate': round(completion_rate, 1),
        }

    def _analyze_failures(
        self,
        categorized: Dict[str, List],
        all_events: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Analyze failure events using LLM."""
        failures = categorized['failures']

        if not failures:
            return [{
                'question': 'Were there any failures?',
                'answer': 'No task failures detected in this workflow. All tasks completed successfully!',
                'task_ids': []
            }]

        # Prepare failure context for LLM
        failure_summary = []
        for f in failures[:5]:  # Limit to first 5 failures
            # Extract error message safely
            result_value = f.get('result')
            if isinstance(result_value, dict):
                error_msg = result_value.get('error', 'Unknown error')
            elif result_value is not None:
                error_msg = str(result_value)
            else:
                error_msg = 'Unknown error'

            failure_summary.append({
                'task_id': f.get('task_id'),
                'description': f.get('description', ''),
                'error': error_msg,
                'metadata': f.get('metadata', {})
            })

        system_message = """You are an expert at analyzing multi-agent workflow logs.
You help developers understand why tasks failed and how to improve their agent systems.

When analyzing logs:
1. Focus on actionable insights
2. Provide specific examples from the logs
3. Be concise but thorough
4. Use bullet points for clarity
5. Reference specific task IDs when relevant

Your responses should be in JSON format as specified."""

        prompt = f"""Analyze these task failures from a multi-agent workflow:

{json.dumps(failure_summary, indent=2)}

Provide a JSON response with this exact structure:
{{
  "failures": [
    {{
      "question": "Why did task X fail?",
      "answer": "Brief explanation with key reason",
      "task_ids": ["0.1", "0.2"]
    }}
  ]
}}

Focus on root causes and patterns. Keep answers concise (2-3 sentences max)."""

        try:
            content = self._call_openai(prompt, system_message)

            # Parse JSON response
            # Try to extract JSON from markdown code blocks if present
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()

            result = json.loads(content)
            return result.get('failures', [])

        except Exception as e:
            print(f"Error analyzing failures with LLM: {e}")
            # Fallback to simple analysis
            return [{
                'question': f'Why did {len(failures)} task(s) fail?',
                'answer': f'Tasks failed with errors. Check the logs for details: {failure_summary[0]["error"][:100] if failure_summary else "No details available"}',
                'task_ids': [f.get('task_id') for f in failures]
            }]

    def _generate_improvements(
        self,
        categorized: Dict[str, List],
        all_events: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """Generate improvement suggestions using LLM."""
        # Analyze worker utilization
        worker_usage = {}
        for worker in categorized['workers']:
            worker_id = worker.get('worker_id')
            worker_role = worker.get('role', 'Unknown')
            worker_usage[worker_id] = {
                'role': worker_role,
                'tasks_assigned': 0,
                'tasks_completed': 0,
                'tasks_failed': 0
            }

        # Count task assignments and completions per worker
        for event in all_events:
            # Skip non-dict items
            if not isinstance(event, dict):
                continue

            event_type = event.get('event_type', '')
            worker_id = event.get('worker_id')

            if worker_id in worker_usage:
                if event_type == 'task_assigned':
                    worker_usage[worker_id]['tasks_assigned'] += 1
                elif event_type == 'task_completed':
                    worker_usage[worker_id]['tasks_completed'] += 1
                elif event_type == 'task_failed':
                    worker_usage[worker_id]['tasks_failed'] += 1

        # Identify unused workers
        unused_workers = [
            {'worker_id': wid, 'role': info['role']}
            for wid, info in worker_usage.items()
            if info['tasks_assigned'] == 0
        ]

        # Prepare context
        context = {
            'total_tasks': len(categorized['tasks']),
            'failures': len(categorized['failures']),
            'total_workers': len(categorized['workers']),
            'unused_workers': len(unused_workers),
            'unused_worker_details': unused_workers[:3],  # Show first 3 unused workers
            'worker_utilization': {
                wid: {
                    'role': info['role'][:50],  # Truncate long roles
                    'tasks_assigned': info['tasks_assigned'],
                    'completed': info['tasks_completed'],
                    'failed': info['tasks_failed']
                }
                for wid, info in list(worker_usage.items())[:5]  # Show first 5 workers
            },
            'sample_failures': [
                {
                    'task_id': f.get('task_id'),
                    'error': str(f.get('result', 'Unknown'))[:200]
                }
                for f in categorized['failures'][:3]
            ],
            'task_types': list(set(t.get('task_type', 'unknown') for t in categorized['tasks']))
        }

        system_message = """You are an expert at analyzing multi-agent workflow logs.
You help developers understand why tasks failed and how to improve their agent systems.

When analyzing logs:
1. Focus on actionable insights
2. Provide specific examples from the logs
3. Be concise but thorough
4. Use bullet points for clarity
5. Reference specific task IDs when relevant

Your responses should be in JSON format as specified."""

        prompt = f"""Based on this multi-agent workflow execution summary:

{json.dumps(context, indent=2)}

IMPORTANT: Pay special attention to:
1. **Unused workers**: {len(unused_workers)} worker(s) were created but never assigned any tasks. This is wasteful and should be flagged.
2. **Worker utilization**: Check if workers are being used efficiently or if some are overloaded while others are idle.
3. **Failure patterns**: Look for systemic issues in task execution.

Suggest 2-4 concrete improvements. Provide a JSON response with this exact structure:
{{
  "improvements": [
    {{
      "title": "Short improvement title",
      "description": "1-2 sentence explanation of the improvement",
      "priority": "high|medium|low"
    }}
  ]
}}

Focus on:
- Unused/idle workers (if any exist, this should be HIGH priority)
- Unbalanced worker utilization
- Error handling and task design
- Worker configuration optimization"""

        try:
            content = self._call_openai(prompt, system_message)

            # Parse JSON response
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()

            result = json.loads(content)
            return result.get('improvements', [])

        except Exception as e:
            print(f"Error generating improvements with LLM: {e}")
            # Fallback suggestions
            improvements = []

            if categorized['failures']:
                improvements.append({
                    'title': 'Add error handling and retries',
                    'description': 'Some tasks failed. Consider adding retry logic and better error handling to improve reliability.',
                    'priority': 'high'
                })

            improvements.append({
                'title': 'Monitor task execution times',
                'description': 'Add timing metrics to identify slow tasks and optimize performance bottlenecks.',
                'priority': 'medium'
            })

            return improvements

    # ==================== ReAct Log Analysis Methods ====================

    def _extract_react_statistics(self, react_log: Dict[str, Any]) -> Dict[str, Any]:
        """Extract statistics from ReAct log format."""
        tool_calls = react_log.get('tool_calls', [])
        toolkits = react_log.get('toolkits', [])

        # Count successful and failed tools
        total_tools = len(tool_calls)
        failed_tools = []
        successful_tools = []

        # Categorize reasoning vs action tools
        reasoning_tools = {'plan', 'hypothesize', 'think', 'contemplate', 'critique', 'synthesize', 'reflect'}
        reasoning_count = 0
        action_count = 0

        for tool in tool_calls:
            tool_name = tool.get('tool_name', '')
            result = tool.get('result', '')

            # Check if failed
            if isinstance(result, str) and 'Tool execution failed' in result:
                failed_tools.append(tool)
            else:
                successful_tools.append(tool)

            # Categorize tool type
            if tool_name in reasoning_tools:
                reasoning_count += 1
            else:
                action_count += 1

        success_rate = (len(successful_tools) / total_tools * 100) if total_tools > 0 else 0

        return {
            'total_tasks': total_tools,  # Map to existing interface
            'completed_tasks': len(successful_tools),
            'failed_tasks': len(failed_tools),
            'total_workers': len(toolkits),  # Map toolkits to workers
            'completion_rate': round(success_rate, 1),
            # Additional ReAct-specific stats (for internal use)
            '_react_stats': {
                'reasoning_steps': reasoning_count,
                'action_steps': action_count,
                'failed_tool_objects': failed_tools,
                'successful_tool_objects': successful_tools,
            }
        }

    def _analyze_react_failures(
        self,
        statistics: Dict[str, Any],
        react_log: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Analyze failures in ReAct logs."""
        failed_tools = statistics.get('_react_stats', {}).get('failed_tool_objects', [])

        if not failed_tools:
            return []

        # Categorize failures
        missing_modules = []
        missing_api_keys = []
        other_errors = []

        for tool in failed_tools:
            result = tool.get('result', '')
            tool_name = tool.get('tool_name', '')
            index = tool.get('index', 0)

            if 'Missing required modules:' in result:
                # Extract module name
                try:
                    module = result.split('Missing required modules:')[1].split('\n')[0].strip()
                    missing_modules.append({
                        'tool': tool_name,
                        'index': index,
                        'module': module
                    })
                except:
                    pass
            elif 'Missing or empty required API keys' in result:
                # Extract API key names
                try:
                    keys_part = result.split('Missing or empty required API keys in environment variables:')[1].split('.')[0].strip()
                    missing_api_keys.append({
                        'tool': tool_name,
                        'index': index,
                        'keys': keys_part
                    })
                except:
                    pass
            else:
                other_errors.append({
                    'tool': tool_name,
                    'index': index,
                    'error': result[:200]  # Truncate long errors
                })

        # Build failure analysis
        failures = []

        if missing_modules:
            tools_list = ', '.join(set(f['tool'] for f in missing_modules))
            modules_list = ', '.join(set(f['module'] for f in missing_modules))
            failures.append({
                'question': f'Why did {len(missing_modules)} tool(s) fail with missing modules?',
                'answer': f'Tools {tools_list} failed because required Python packages are not installed: {modules_list}. Install with: pip install {modules_list.replace(", ", " ")}',
                'task_ids': [f['index'] for f in missing_modules]
            })

        if missing_api_keys:
            tools_list = ', '.join(set(f['tool'] for f in missing_api_keys))
            # Get unique API keys
            all_keys = []
            for f in missing_api_keys:
                keys_str = f['keys']
                all_keys.extend([k.strip() for k in keys_str.split(',')])
            unique_keys = ', '.join(set(all_keys))

            failures.append({
                'question': f'Why did {len(missing_api_keys)} search tool(s) fail?',
                'answer': f'Tools {tools_list} failed due to missing API keys: {unique_keys}. Configure these environment variables before running.',
                'task_ids': [f['index'] for f in missing_api_keys]
            })

        if other_errors:
            failures.append({
                'question': f'What other errors occurred?',
                'answer': f'{len(other_errors)} tool(s) failed with execution errors. Check tool configurations and inputs.',
                'task_ids': [f['index'] for f in other_errors]
            })

        return failures

    def _generate_react_improvements(
        self,
        statistics: Dict[str, Any],
        failures: List[Dict[str, Any]],
        react_log: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        """Generate improvement suggestions for ReAct logs."""
        improvements = []
        failed_tools = statistics.get('_react_stats', {}).get('failed_tool_objects', [])

        # Check for missing modules
        missing_modules = set()
        for tool in failed_tools:
            result = tool.get('result', '')
            if 'Missing required modules:' in result:
                try:
                    module = result.split('Missing required modules:')[1].split('\n')[0].strip()
                    missing_modules.add(module)
                except:
                    pass

        if missing_modules:
            modules_str = ', '.join(missing_modules)
            improvements.append({
                'title': 'Install Missing Python Packages',
                'description': f'Install required packages to enable all tools: pip install {" ".join(missing_modules)}',
                'priority': 'high'
            })

        # Check for missing API keys
        missing_keys = set()
        for tool in failed_tools:
            result = tool.get('result', '')
            if 'Missing or empty required API keys' in result:
                try:
                    keys_part = result.split('Missing or empty required API keys in environment variables:')[1].split('.')[0].strip()
                    for key in keys_part.split(','):
                        missing_keys.add(key.strip())
                except:
                    pass

        if missing_keys:
            keys_str = ', '.join(missing_keys)
            improvements.append({
                'title': 'Configure Missing API Keys',
                'description': f'Set environment variables for: {keys_str}. This will enable search functionality.',
                'priority': 'high'
            })

        # Check for tool fallback patterns
        tool_calls = react_log.get('tool_calls', [])
        failed_count = statistics.get('failed_tasks', 0)
        if failed_count >= 3:
            # Multiple failures suggest tool availability issues
            improvements.append({
                'title': 'Validate Tool Availability Before Use',
                'description': f'{failed_count} tools failed. Consider pre-validating tool availability to avoid multiple failed attempts.',
                'priority': 'medium'
            })

        # Check reasoning efficiency
        react_stats = statistics.get('_react_stats', {})
        reasoning_steps = react_stats.get('reasoning_steps', 0)
        action_steps = react_stats.get('action_steps', 0)

        if reasoning_steps > action_steps * 2:
            improvements.append({
                'title': 'Optimize Reasoning Chain',
                'description': f'{reasoning_steps} reasoning steps vs {action_steps} action steps. Consider consolidating related thoughts to reduce LLM calls.',
                'priority': 'low'
            })

        # Check toolkit utilization
        toolkits = react_log.get('toolkits', [])
        used_toolkits = set()
        for tool in tool_calls:
            tool_name = tool.get('tool_name', '')
            # Map tool names to toolkits (simple heuristic)
            if 'search' in tool_name:
                used_toolkits.add('SearchToolkit')
            elif tool_name in {'plan', 'think', 'contemplate', 'reflect'}:
                used_toolkits.add('ThinkingToolkit')
            elif tool_name in {'add', 'subtract', 'multiply', 'divide'}:
                used_toolkits.add('MathToolkit')

        unused_toolkits = set(toolkits) - used_toolkits
        if unused_toolkits:
            improvements.append({
                'title': 'Expand Toolkit Coverage',
                'description': f'Available toolkits not used: {", ".join(unused_toolkits)}. Consider if these could help solve the task.',
                'priority': 'low'
            })

        return improvements

    def _analyze_react_log(self, react_log: Dict[str, Any], filename: str) -> Dict[str, Any]:
        """
        Analyze a ReAct format log and return structured insights.

        Returns same structure as analyze_log() for UI compatibility.
        """
        # Extract statistics (maps to existing interface)
        statistics = self._extract_react_statistics(react_log)

        # Analyze failures
        failures = self._analyze_react_failures(statistics, react_log)

        # Generate improvements
        improvements = self._generate_react_improvements(statistics, failures, react_log)

        # Remove internal stats before returning
        result_stats = {k: v for k, v in statistics.items() if not k.startswith('_')}

        return {
            'failures': failures,
            'improvements': improvements,
            'statistics': result_stats,
        }


if __name__ == '__main__':
    # Test the analyzer
    import sys
    from pathlib import Path

    # Check for API key
    if not os.getenv('OPENAI_API_KEY'):
        print("Error: OPENAI_API_KEY environment variable not set")
        sys.exit(1)

    print("Testing LogAnalyzer...")

    # Load a sample log file
    sample_log = Path(__file__).parent.parent / 'src' / 'data' / 'multiple_single_agents_logs.json'

    if not sample_log.exists():
        print(f"Sample log file not found: {sample_log}")
        sys.exit(1)

    with open(sample_log, 'r') as f:
        events = json.load(f)

    analyzer = LogAnalyzer()
    result = analyzer.analyze_log(events, 'multiple_single_agents_logs.json')

    print("\nAnalysis Result:")
    print(json.dumps(result, indent=2))
