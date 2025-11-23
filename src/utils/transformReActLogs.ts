import type { Node, Edge } from 'reactflow';
import type { ReasoningNodeData } from '../components/nodes/ReasoningNode';
import type { ActionNodeData } from '../components/nodes/ActionNode';
import type { TaskHeaderNodeData } from '../components/nodes/TaskHeaderNode';

// ReAct log format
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

/**
 * Check if data is in ReAct log format
 */
export function isReActLog(data: any): data is ReActLog {
  return (
    data &&
    typeof data === 'object' &&
    'tool_calls' in data &&
    'reasoning_steps' in data &&
    'action_steps' in data &&
    'pattern' in data
  );
}

/**
 * Check if tool is a reasoning tool
 */
function isReasoningTool(toolName: string): boolean {
  const reasoningTools = new Set([
    'plan',
    'hypothesize',
    'think',
    'contemplate',
    'critique',
    'synthesize',
    'reflect',
  ]);
  return reasoningTools.has(toolName);
}

/**
 * Get color for reasoning tool (matching ReasoningNode colors)
 */
function getReasoningColor(toolName: string): string {
  const colors: Record<string, string> = {
    plan: '#7c3aed',
    think: '#2563eb',
    contemplate: '#0891b2',
    critique: '#db2777',
    synthesize: '#059669',
    reflect: '#ea580c',
    hypothesize: '#8b5cf6',
  };
  return colors[toolName] || '#8338ec';
}

/**
 * Transform ReAct log to React Flow graph structure
 */
export function transformReActToGraph(logData: ReActLog): {
  nodes: Node[];
  edges: Edge[];
} {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  console.log('[transformReActToGraph] Processing', logData.tool_calls.length, 'tool calls');

  // Add task header node at the top
  const taskHeaderNode: Node<TaskHeaderNodeData> = {
    id: 'task-header',
    type: 'taskHeader',
    data: {
      task: logData.task,
      timestamp: logData.timestamp,
      pattern: logData.pattern,
    },
    position: { x: 0, y: 0 }, // Will be positioned at the top by layout
  };
  nodes.push(taskHeaderNode);

  // Track node types for edge connections
  const nodeTypes: Array<'reasoning' | 'action'> = [];

  // Process each tool call in order
  logData.tool_calls.forEach((toolCall, idx) => {
    const nodeId = `tool-${idx}`;
    const isReasoning = isReasoningTool(toolCall.tool_name);
    nodeTypes.push(isReasoning ? 'reasoning' : 'action');

    // Get content from arguments (reasoning tools) or format arguments (action tools)
    const getContent = () => {
      if (isReasoning) {
        // For reasoning tools, content is usually in the first argument
        const firstArg = Object.values(toolCall.arguments)[0];
        return typeof firstArg === 'string' ? firstArg : JSON.stringify(firstArg);
      }
      return '';
    };

    // Create node based on type
    if (isReasoning) {
      const node: Node<ReasoningNodeData> = {
        id: nodeId,
        type: 'reasoning',
        data: {
          tool_name: toolCall.tool_name,
          content: getContent(),
          index: toolCall.index,
        },
        position: { x: 0, y: idx * 150 }, // Will be recalculated by layout
      };
      nodes.push(node);
    } else {
      const node: Node<ActionNodeData> = {
        id: nodeId,
        type: 'action',
        data: {
          tool_name: toolCall.tool_name,
          arguments: toolCall.arguments,
          result: toolCall.result,
          index: toolCall.index,
        },
        position: { x: 0, y: idx * 150 }, // Will be recalculated by layout
      };
      nodes.push(node);
    }

    // Create edge from previous node
    if (idx > 0) {
      const previousNodeId = `tool-${idx - 1}`;
      const previousType = nodeTypes[idx - 1];
      const currentType = nodeTypes[idx];

      // Use the target node's color for the edge
      const edgeColor = isReasoning
        ? getReasoningColor(toolCall.tool_name)
        : '#00d9ff'; // Cyan for actions

      // Determine handles based on node types
      let sourceHandle: string;
      let targetHandle: string;

      if (previousType === 'reasoning' && currentType === 'action') {
        // Reasoning → Action: left to right (horizontal)
        sourceHandle = 'right';
        targetHandle = 'left';
      } else if (previousType === 'action' && currentType === 'reasoning') {
        // Action → Reasoning: right to left (horizontal)
        sourceHandle = 'right';  // Action's right handle is source
        targetHandle = 'left';   // Reasoning's left handle is target
      } else {
        // Same column: vertical connection
        sourceHandle = 'bottom';
        targetHandle = 'top';
      }

      const edge: Edge = {
        id: `edge-${idx - 1}-${idx}`,
        source: previousNodeId,
        target: nodeId,
        sourceHandle,
        targetHandle,
        type: 'smoothstep',
        animated: true,
        style: {
          stroke: edgeColor,
          strokeWidth: 2,
        },
      };
      edges.push(edge);
    }
  });

  console.log('[transformReActToGraph] Created', nodes.length, 'nodes and', edges.length, 'edges');
  console.log('[transformReActToGraph] Node types:', nodes.map(n => `${n.id}:${n.type}`).join(', '));

  return { nodes, edges };
}
