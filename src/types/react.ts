// ReAct pattern related types

export interface ReActLog {
  task: string;
  timestamp: string;
  pattern: string;
  toolkits: string[];
  tool_calls: ToolCall[];
  reasoning_steps: ToolCall[];
  action_steps: ToolCall[];
  summary: Record<string, any>;
  final_response?: string;
}

export interface ToolCall {
  index: number;
  tool_name: string;
  arguments: Record<string, any>;
  result: string;
  tool_call_id?: string;
}

export interface ReasoningNodeData {
  tool_name: string;
  content: string;
  index: number;
  timestamp?: string;
}

export interface ActionNodeData {
  tool_name: string;
  arguments: Record<string, any>;
  result: string;
  index: number;
  timestamp?: string;
}
