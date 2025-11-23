#!/bin/bash

# Startup script for Agent Log Analyzer API

echo "Starting Agent Log Analyzer API..."

# Check if OPENAI_API_KEY is set
if [ -z "$OPENAI_API_KEY" ]; then
    echo "Warning: OPENAI_API_KEY environment variable not set"
    echo "The API will not work without it. Please set it with:"
    echo "  export OPENAI_API_KEY='your-api-key'"
    echo ""
fi

# Install dependencies if needed
if [ ! -d "../venv" ]; then
    echo "Python dependencies not found. Please install:"
    echo "  pip install -r requirements.txt"
    echo ""
fi

# Start the Flask server
python server.py
