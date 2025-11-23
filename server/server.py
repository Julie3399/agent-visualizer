"""
Flask server for agent log analysis using OpenAI GPT-4.
"""
import json
import os
import time
from pathlib import Path
from typing import Dict, Any, List
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from log_analyzer import LogAnalyzer

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend requests

# In-memory cache for analysis results
analysis_cache: Dict[str, Dict[str, Any]] = {}

# Chat history storage (per log file)
chat_histories: Dict[str, List[Dict[str, str]]] = {}

# OpenAI client
openai_client = None

# Initialize log analyzer (lazy loaded)
log_analyzer = None


def get_openai_client() -> OpenAI:
    """Get or create OpenAI client instance."""
    global openai_client
    if openai_client is None:
        api_key = os.getenv('OPENAI_API_KEY')
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable not set")
        openai_client = OpenAI(api_key=api_key)
    return openai_client


def get_analyzer() -> LogAnalyzer:
    """Get or create log analyzer instance."""
    global log_analyzer
    if log_analyzer is None:
        log_analyzer = LogAnalyzer()
    return log_analyzer


def get_log_path(filename: str) -> Path:
    """Get the path to a log file in the data directory."""
    # Log files are in agent-visualizer/src/data/
    data_dir = Path(__file__).parent.parent / 'src' / 'data'
    log_path = data_dir / filename

    if not log_path.exists():
        raise FileNotFoundError(f"Log file not found: {filename}")

    return log_path


def get_chat_system_message(log_events: list) -> str:
    """Generate system message with log context for chat."""
    # Prepare log context - convert to formatted string
    log_context = json.dumps(log_events, indent=2)

    # Truncate if too large (keep first 50 events as sample)
    if len(log_events) > 50:
        truncated_events = log_events[:50]
        log_context = json.dumps(truncated_events, indent=2)
        log_context += f"\n\n... (truncated, showing first 50 of {len(log_events)} events)"

    return f"""You are a helpful assistant analyzing multi-agent workflow logs.

You have access to the complete log events for this workflow:

{log_context}

Answer questions about:
- Task execution (what happened, when, why)
- Task failures and errors
- Worker/agent assignments and utilization
- Workflow performance and timing
- Specific events or transitions

Keep responses concise (2-4 sentences) and reference specific task IDs, worker IDs, or event types when relevant.
If you don't have enough information to answer accurately, say so."""


@app.route('/api/analyze-logs', methods=['POST'])
def analyze_logs():
    """
    Analyze a log file and return insights.

    Request body:
    {
        "filename": "multiple_single_agents_logs.json",
        "force_refresh": false  # Optional: bypass cache
    }

    Response:
    {
        "failures": [...],
        "improvements": [...],
        "statistics": {...},
        "cached": true/false
    }
    """
    try:
        data = request.get_json()

        if not data or 'filename' not in data:
            return jsonify({'error': 'Missing required field: filename'}), 400

        filename = data['filename']
        force_refresh = data.get('force_refresh', False)

        # Check cache first
        if filename in analysis_cache and not force_refresh:
            result = analysis_cache[filename].copy()
            result['cached'] = True
            return jsonify(result)

        # Load log file
        log_path = get_log_path(filename)
        with open(log_path, 'r', encoding='utf-8') as f:
            log_events = json.load(f)

        # Analyze with LLM
        analyzer = get_analyzer()
        analysis = analyzer.analyze_log(log_events, filename)

        # Cache the result
        analysis_cache[filename] = analysis

        # Add cache flag
        result = analysis.copy()
        result['cached'] = False

        return jsonify(result)

    except FileNotFoundError as e:
        return jsonify({'error': str(e)}), 404

    except Exception as e:
        print(f"Error analyzing logs: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({'status': 'ok', 'service': 'agent-log-analyzer'})


@app.route('/api/cache/clear', methods=['POST'])
def clear_cache():
    """Clear the analysis cache."""
    global analysis_cache
    analysis_cache.clear()
    return jsonify({'message': 'Cache cleared successfully'})


@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Chat endpoint for asking questions about workflow logs.

    Request body:
    {
        "filename": "multiple_single_agents_logs.json",
        "message": "What tasks failed?"
    }

    Response:
    {
        "response": "No tasks failed in this workflow...",
        "message_id": "1"
    }
    """
    try:
        data = request.get_json()

        if not data or 'filename' not in data or 'message' not in data:
            return jsonify({'error': 'Missing required fields: filename and message'}), 400

        filename = data['filename']
        user_message = data['message']

        # Load log file
        log_path = get_log_path(filename)
        with open(log_path, 'r', encoding='utf-8') as f:
            log_events = json.load(f)

        # Initialize chat history if needed
        if filename not in chat_histories:
            chat_histories[filename] = []

        # Build messages for OpenAI API
        messages = [
            {"role": "system", "content": get_chat_system_message(log_events)}
        ]

        # Add chat history
        messages.extend(chat_histories[filename])

        # Add current user message
        messages.append({"role": "user", "content": user_message})

        # Get response from OpenAI
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.7,
            max_tokens=500
        )

        ai_response = response.choices[0].message.content

        # Add to history
        chat_histories[filename].append({
            'role': 'user',
            'content': user_message
        })
        chat_histories[filename].append({
            'role': 'assistant',
            'content': ai_response
        })

        return jsonify({
            'response': ai_response,
            'message_id': str(len(chat_histories[filename]))
        })

    except FileNotFoundError as e:
        return jsonify({'error': str(e)}), 404

    except Exception as e:
        print(f"Error in chat: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'Chat error: {str(e)}'}), 500


@app.route('/api/chat/clear', methods=['POST'])
def clear_chat():
    """Clear chat history for a log file."""
    try:
        data = request.get_json()

        if not data or 'filename' not in data:
            return jsonify({'error': 'Missing required field: filename'}), 400

        filename = data['filename']

        # Clear history
        if filename in chat_histories:
            chat_histories[filename] = []

        return jsonify({'message': 'Chat history cleared successfully'})

    except Exception as e:
        print(f"Error clearing chat: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    print("Starting Agent Log Analyzer API server...")
    print("Server will run on http://localhost:5001")
    print("Make sure OPENAI_API_KEY is set in your environment")
    app.run(host='0.0.0.0', port=5001, debug=True)
