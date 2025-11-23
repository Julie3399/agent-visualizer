#!/usr/bin/env python3
"""Basic test to verify log generator works."""

import sys
import json
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent.parent))

# Test imports
print("Testing imports...")
try:
    from log_generator.core import SimpleChatAgent, Message, Task, LogGenerator
    from log_generator.workflows import SimpleWorkforce, ReActAgent
    from log_generator.toolkits import ThinkingToolkit, SearchToolkit, MathToolkit
    print("✅ All imports successful")
except ImportError as e:
    print(f"❌ Import error: {e}")
    sys.exit(1)

# Test Message
print("\nTesting Message class...")
msg = Message.make_user_message("Hello")
assert msg.role == "user"
assert msg.content == "Hello"
print("✅ Message class works")

# Test Task
print("\nTesting Task class...")
task = Task(description="Test task", task_id="test-001")
assert task.task_id == "test-001"
assert task.description == "Test task"
task.assign_to("worker-001")
assert task.assigned_worker_id == "worker-001"
print("✅ Task class works")

# Test LogGenerator
print("\nTesting LogGenerator...")
logger = LogGenerator()
logger.log_event({"event_type": "test", "data": "test"})
assert len(logger) == 1
print("✅ LogGenerator works")

# Test ThinkingToolkit
print("\nTesting ThinkingToolkit...")
toolkit = ThinkingToolkit()
assert "plan" in toolkit.list_tools()
assert "think" in toolkit.list_tools()
result = toolkit.execute_thinking("plan", "Test plan")
assert result["success"] == True
print("✅ ThinkingToolkit works")

# Test generating a simple log structure
print("\nTesting log structure generation...")
test_log = {
    "timestamp": "2024-01-01T12:00:00Z",
    "workforce_id": "test-workforce",
    "event_type": "worker_created",
    "worker_id": "test-worker",
    "role": "Test Role"
}

# Verify JSON serialization
json_str = json.dumps(test_log, indent=2)
parsed = json.loads(json_str)
assert parsed["event_type"] == "worker_created"
print("✅ Log structure is valid JSON")

print("\n" + "=" * 60)
print("✅ All basic tests passed!")
print("=" * 60)
print("\nThe log generator module is ready to use.")
print("Next steps:")
print("1. Set your OPENAI_API_KEY environment variable")
print("2. Run: python log_generator/examples/generate_workforce_log.py")
print("3. Run: python log_generator/examples/generate_react_log.py")
