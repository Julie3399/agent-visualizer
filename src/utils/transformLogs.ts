import type { Node } from 'reactflow';
import type {
  AgentWorkflowEvent,
  GraphNode,
  GraphEdge,
  AgentNodeData,
  TaskNodeData,
  TaskState,
  GraphData,
} from '../types';

/**
 * Transform agent workflow events into React Flow graph structure
 */
export function transformEventsToGraph(events: AgentWorkflowEvent[]): GraphData {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  // Create parent group nodes FIRST (they must appear before children)
  // Size will be calculated dynamically based on children
  const workerGroupNode: Node = {
    id: 'worker-agents-group',
    type: 'group',
    data: {
      label: 'WORKER AGENTS',
      color: '#8338ec', // Purple for agents
      icon: '👥',
    },
    position: { x: 0, y: 0 },
    style: {
      zIndex: -1,
    },
  };

  const taskPoolNode: Node = {
    id: 'task-pool-group',
    type: 'group',
    data: {
      label: 'TASK POOL',
      color: '#ffbe0b', // Gold/Yellow for tasks
      icon: '📋',
    },
    position: { x: 0, y: 0 },
    style: {
      zIndex: -1,
    },
  };

  // Add parent nodes at the beginning
  nodes.push(workerGroupNode, taskPoolNode);

  // Maps to track created nodes
  const workerNodes = new Map<string, Node<AgentNodeData>>();
  const taskNodes = new Map<string, Node<TaskNodeData>>();

  // Process events in order
  events.forEach((event) => {
    switch (event.event_type) {
      case 'worker_created': {
        const nodeData: AgentNodeData = {
          worker_id: event.worker_id,
          role: event.role,
          worker_type: event.worker_type,
          timestamp: event.timestamp,
        };

        const node: Node<AgentNodeData> = {
          id: event.worker_id,
          type: 'agent',
          data: nodeData,
          position: { x: 0, y: 0 }, // Will be calculated by layout (relative to parent)
          parentId: 'worker-agents-group',
          extent: 'parent' as const,
        };

        nodes.push(node);
        workerNodes.set(event.worker_id, node);
        break;
      }

      case 'task_created': {
        const nodeData: TaskNodeData = {
          task_id: event.task_id,
          description: event.description,
          parent_task_id: event.parent_task_id,
          state: 'pending',
          timestamp: event.timestamp,
        };

        const node: Node<TaskNodeData> = {
          id: event.task_id,
          type: 'task',
          data: nodeData,
          position: { x: 0, y: 0 }, // Relative to parent
          parentId: 'task-pool-group',
          extent: 'parent' as const,
        };

        nodes.push(node);
        taskNodes.set(event.task_id, node);
        break;
      }

      case 'task_decomposed': {
        // Create parent-child edges with subtle animation
        event.subtask_ids.forEach((subtaskId) => {
          const edge: GraphEdge = {
            id: `${event.parent_task_id}-${subtaskId}`,
            source: event.parent_task_id,
            target: subtaskId,
            sourceHandle: 'bottom', // Connect from parent task's bottom
            targetHandle: 'top', // Connect to subtask's top
            type: 'smoothstep',
            label: '🔀 subtask',
            data: {
              type: 'parent_child',
              label: 'decomposes to',
            },
            style: {
              stroke: '#8338ec',
              strokeWidth: 2,
              strokeDasharray: '5,5',
            },
            labelStyle: {
              fill: '#8338ec',
              fontSize: 11,
              fontWeight: 600,
            },
            labelBgStyle: {
              fill: '#151934',
              fillOpacity: 0.9,
            },
            labelBgPadding: [4, 8] as [number, number],
            labelBgBorderRadius: 4,
            animated: true, // Enable subtle flow
          };

          edges.push(edge);
        });
        break;
      }

      case 'task_assigned': {
        // Create worker -> task edge with flow animation
        const edge: GraphEdge = {
          id: `${event.worker_id}-${event.task_id}`,
          source: event.worker_id,
          target: event.task_id,
          sourceHandle: 'top', // Connect from worker's top
          targetHandle: 'bottom', // Connect to task's bottom
          type: 'smoothstep',
          label: '🎯 assigned',
          data: {
            type: 'executes',
            animated: true,
          },
          style: {
            stroke: '#00d9ff',
            strokeWidth: 3,
          },
          labelStyle: {
            fill: '#00d9ff',
            fontSize: 11,
            fontWeight: 600,
          },
          labelBgStyle: {
            fill: '#151934',
            fillOpacity: 0.9,
          },
          labelBgPadding: [4, 8] as [number, number],
          labelBgBorderRadius: 4,
          animated: true, // Enable flow animation
        };

        edges.push(edge);

        // Update task node with worker info
        const taskNode = taskNodes.get(event.task_id);
        if (taskNode) {
          taskNode.data = {
            ...taskNode.data,
            worker_id: event.worker_id,
          };
        }
        break;
      }

      case 'task_started': {
        // Update task state to running
        const taskNode = taskNodes.get(event.task_id);
        if (taskNode) {
          taskNode.data = {
            ...taskNode.data,
            state: 'running',
          };
          // Add running class for animation
          taskNode.className = 'running';
        }
        break;
      }

      case 'task_completed': {
        // Update task state to completed
        const taskNode = taskNodes.get(event.task_id);
        if (taskNode) {
          taskNode.data = {
            ...taskNode.data,
            state: 'completed',
            result_summary: event.result_summary,
            processing_time_seconds: event.processing_time_seconds,
            token_usage: event.token_usage?.total_tokens,
            completed_at: event.timestamp,
          };
          // Remove running class
          taskNode.className = '';
        }
        break;
      }

      case 'task_failed': {
        // Update task state to failed
        const taskNode = taskNodes.get(event.task_id);
        if (taskNode) {
          taskNode.data = {
            ...taskNode.data,
            state: 'failed',
          };
          taskNode.className = '';
        }
        break;
      }
    }
  });

  return { nodes, edges };
}

/**
 * Get color for agent role
 */
export function getAgentColor(role: string): string {
  const roleLower = role.toLowerCase();

  if (roleLower.includes('research')) return '#00d9ff'; // Cyan
  if (roleLower.includes('analyst') || roleLower.includes('analysis')) return '#8338ec'; // Purple
  if (roleLower.includes('writer') || roleLower.includes('write')) return '#06ffa5'; // Mint
  if (roleLower.includes('planner') || roleLower.includes('plan')) return '#ffbe0b'; // Gold

  return '#ff006e'; // Magenta (default)
}

/**
 * Get color for task state
 */
export function getTaskStateColor(state: TaskState): string {
  switch (state) {
    case 'pending':
      return '#6b7394'; // Gray
    case 'running':
      return '#00d9ff'; // Cyan
    case 'completed':
      return '#06ffa5'; // Mint
    case 'failed':
      return '#ff006e'; // Magenta
    default:
      return '#6b7394';
  }
}
