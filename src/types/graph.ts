import type { Node, Edge } from 'reactflow';

// Node types for different elements in the agent execution graph
export type NodeType = 'agent' | 'task';

export type TaskState = 'pending' | 'running' | 'completed' | 'failed';

// Agent node data
export interface AgentNodeData {
  worker_id: string;
  role: string;
  worker_type: string;
  timestamp: string;
}

// Task node data
export interface TaskNodeData {
  task_id: string;
  description: string;
  parent_task_id: string | null;
  state: TaskState;
  worker_id?: string;
  result_summary?: string;
  processing_time_seconds?: number;
  token_usage?: number;
  timestamp: string;
  completed_at?: string;
}

// Union type for all node data
export type GraphNodeData = AgentNodeData | TaskNodeData;

// Type guards
export function isAgentNode(node: Node): node is Node<AgentNodeData> {
  return node.type === 'agent';
}

export function isTaskNode(node: Node): node is Node<TaskNodeData> {
  return node.type === 'task';
}

// Edge types
export type EdgeType =
  | 'parent_child'    // Task decomposition
  | 'executes'        // Worker executes task
  | 'depends_on';     // Task dependency

export interface GraphEdgeData {
  type: EdgeType;
  label?: string;
  animated?: boolean;
}

// Type aliases for convenience
export type GraphNode = Node<GraphNodeData>;
export type GraphEdge = Edge<GraphEdgeData>;

// Graph state
export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
