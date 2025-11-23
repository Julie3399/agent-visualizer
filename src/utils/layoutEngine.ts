import dagre from 'dagre';
import type { GraphNode, GraphEdge } from '../types';

export interface LayoutOptions {
  direction?: 'TB' | 'LR' | 'BT' | 'RL';
  nodeWidth?: number;
  nodeHeight?: number;
  rankSep?: number;
  nodeSep?: number;
}

const defaultOptions: Required<LayoutOptions> = {
  direction: 'TB', // Top to Bottom
  nodeWidth: 280,  // Larger for better readability
  nodeHeight: 100, // Taller for better readability
  rankSep: 120,    // Vertical space between ranks
  nodeSep: 80,     // Horizontal space between nodes
};

/**
 * Layout ReAct nodes in a two-column flow
 * Left column: Reasoning nodes
 * Right column: Action nodes
 * Action nodes align horizontally with their preceding reasoning node
 */
function layoutReActNodes(
  nodes: GraphNode[],
  _opts: Required<LayoutOptions>
): GraphNode[] {
  const baseSpacing = 250; // Base vertical space between nodes (increased for better visibility)
  const actionOffset = 250; // Vertical offset for consecutive actions
  const leftX = 150; // X position for reasoning nodes (left column)
  const rightX = 600; // X position for action nodes (right column)
  const taskHeaderSpacing = 180; // Space below task header
  const startY = 100; // Start from top

  // Separate task header from other nodes
  const taskHeaderNode = nodes.find(n => n.type === 'taskHeader');
  const flowNodes = nodes.filter(n => n.type !== 'taskHeader');

  let currentY = startY;

  // Position task header at the top, aligned with reasoning column (left)
  const layoutedNodes: GraphNode[] = [];
  if (taskHeaderNode) {
    // Align task header with the left column (reasoning nodes)
    // Offset slightly to the left to account for node width
    const taskHeaderX = leftX - 25; // Align with reasoning nodes
    layoutedNodes.push({
      ...taskHeaderNode,
      position: { x: taskHeaderX, y: 50 },
    });
    // Add spacing after task header
    currentY = startY + taskHeaderSpacing;
  }

  let lastNodeType: 'reasoning' | 'action' | null = null;

  // Layout flow nodes
  const layoutedFlowNodes = flowNodes.map((node) => {
    const isReasoning = node.type === 'reasoning';

    if (isReasoning) {
      // If previous node was an action, add extra spacing
      if (lastNodeType === 'action') {
        currentY += baseSpacing;
      } else if (lastNodeType === 'reasoning') {
        // If previous was also reasoning, add spacing
        currentY += baseSpacing;
      }
      // For first node, currentY is already startY

      const position = {
        x: leftX,
        y: currentY,
      };

      lastNodeType = 'reasoning';
      return {
        ...node,
        position,
      };
    } else {
      // Action node
      // If previous node was reasoning, stay at same Y (horizontal alignment)
      // If previous node was action, add small offset
      if (lastNodeType === 'action') {
        currentY += actionOffset;
      }
      // If lastNodeType === 'reasoning', keep currentY the same (horizontal alignment)

      const position = {
        x: rightX,
        y: currentY,
      };

      lastNodeType = 'action';
      return {
        ...node,
        position,
      };
    }
  });

  // Combine task header and flow nodes
  return [...layoutedNodes, ...layoutedFlowNodes];
}

/**
 * Apply Dagre layout algorithm to nodes and edges
 */
export function applyDagreLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options: LayoutOptions = {}
): GraphNode[] {
  const opts = { ...defaultOptions, ...options };

  // Check if this is a ReAct flow (has reasoning/action nodes)
  const hasReActNodes = nodes.some(n => n.type === 'reasoning' || n.type === 'action');

  if (hasReActNodes) {
    // Use simple vertical layout for ReAct nodes
    return layoutReActNodes(nodes, opts);
  }

  // Separate parent nodes and child nodes
  const parentNodes = nodes.filter(n => !n.parentId);
  const childNodes = nodes.filter(n => n.parentId);

  // Layout child nodes within each parent group
  const agentNodes = childNodes.filter(n => n.type === 'agent');
  const taskNodes = childNodes.filter(n => n.type === 'task');

  // Layout agents within worker group
  const layoutedAgents = layoutNodesInGroup(agentNodes, edges, opts);

  // Layout ALL tasks within task pool (don't move running tasks)
  const layoutedTasks = layoutNodesInGroup(taskNodes, edges, opts);

  // Calculate dynamic sizes for parent groups
  const padding = 80; // Padding around children
  const groupGap = 150; // Gap between groups

  // Calculate bounds for each group
  // For agent group
  const agentBounds = layoutedAgents.length > 0
    ? calculateBoundingBox(layoutedAgents, opts)
    : { width: 400, height: 200, totalHeight: 0 };

  // For task pool: all tasks stay here
  const taskBounds = layoutedTasks.length > 0
    ? calculateBoundingBox(layoutedTasks, opts)
    : { width: 400, height: 200, totalHeight: 0 };

  // Update parent nodes with calculated sizes and positions
  const updatedParentNodes = parentNodes.map(parent => {
    if (parent.id === 'task-pool-group') {
      // task-pool-group positioned at the top
      return {
        ...parent,
        position: { x: 0, y: 0 },
        style: {
          ...parent.style,
          width: taskBounds.width + padding * 2,
          height: taskBounds.height + padding * 2,
        },
      };
    } else {
      // worker-agents-group positioned below task-pool-group
      const yPosition = taskBounds.height + padding * 2 + groupGap;
      return {
        ...parent,
        position: { x: 0, y: yPosition },
        style: {
          ...parent.style,
          width: agentBounds.width + padding * 2,
          height: agentBounds.height + padding * 2,
        },
      };
    }
  });

  // Combine all nodes
  const layoutedNodes = [
    ...updatedParentNodes,
    ...layoutedAgents,
    ...layoutedTasks,
  ];

  return layoutedNodes;
}

/**
 * Calculate bounding box for a set of nodes
 */
function calculateBoundingBox(
  nodes: GraphNode[],
  _opts: Required<LayoutOptions>
): { width: number; height: number; totalHeight: number } {
  if (nodes.length === 0) {
    return { width: 0, height: 0, totalHeight: 0 };
  }

  const positions = nodes.map(n => ({
    x: n.position.x,
    y: n.position.y,
    width: n.type === 'agent' ? 240 : 280,
    height: n.type === 'agent' ? 90 : 100,
  }));

  const minX = Math.min(...positions.map(p => p.x));
  const maxX = Math.max(...positions.map(p => p.x + p.width));
  const minY = Math.min(...positions.map(p => p.y));
  const maxY = Math.max(...positions.map(p => p.y + p.height));

  return {
    width: maxX - minX,
    height: maxY - minY,
    totalHeight: maxY, // For positioning next group
  };
}

/**
 * Layout nodes within a group using Dagre
 */
function layoutNodesInGroup(
  groupNodes: GraphNode[],
  allEdges: GraphEdge[],
  opts: Required<LayoutOptions>
): GraphNode[] {
  if (groupNodes.length === 0) return [];

  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  dagreGraph.setGraph({
    rankdir: opts.direction,
    ranksep: opts.rankSep,
    nodesep: opts.nodeSep,
  });

  // Add nodes to dagre graph
  groupNodes.forEach((node) => {
    // Agent nodes: 240px wide, 90px tall
    // Task nodes: 280px wide, 100px tall
    const width = node.type === 'agent' ? 240 : 280;
    const height = node.type === 'agent' ? 90 : 100;

    dagreGraph.setNode(node.id, { width, height });
  });

  // Add edges that connect nodes within this group
  const nodeIds = new Set(groupNodes.map(n => n.id));
  allEdges.forEach((edge) => {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      dagreGraph.setEdge(edge.source, edge.target);
    }
  });

  // Calculate layout
  dagre.layout(dagreGraph);

  // Apply calculated positions (relative to parent, with padding)
  const padding = 40;
  const layoutedNodes = groupNodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);

    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWithPosition.width / 2 + padding,
        y: nodeWithPosition.y - nodeWithPosition.height / 2 + padding,
      },
    };
  });

  return layoutedNodes;
}
