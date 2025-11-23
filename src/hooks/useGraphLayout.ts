import { useMemo, useRef } from 'react';
import type { GraphNode, GraphEdge } from '../types';
import type { LayoutOptions } from '../utils/layoutEngine';
import { applyDagreLayout } from '../utils/layoutEngine';

/**
 * Hook to apply layout algorithm to nodes
 * @param nodes - Array of graph nodes
 * @param edges - Array of graph edges
 * @param options - Layout options
 */
export function useGraphLayout(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options: LayoutOptions = {}
): GraphNode[] {
  const prevNodesRef = useRef<GraphNode[]>([]);
  const prevResultRef = useRef<GraphNode[]>([]);

  return useMemo(() => {
    if (nodes.length === 0) return [];

    // Check if nodes structure changed by comparing IDs (order-independent)
    const currentIds = new Set(nodes.map(n => n.id));
    const prevIds = new Set(prevNodesRef.current.map(n => n.id));

    const hasNewNodes = nodes.some(n => !prevIds.has(n.id));
    const hasRemovedNodes = prevNodesRef.current.some(n => !currentIds.has(n.id));
    const nodesStructureChanged = hasNewNodes || hasRemovedNodes;

    if (!nodesStructureChanged && prevResultRef.current.length > 0) {
      // Nodes structure hasn't changed, just update data (like state) without re-layout
      const updatedNodes = nodes.map(currentNode => {
        const prevNode = prevResultRef.current.find(n => n.id === currentNode.id);
        if (prevNode) {
          // Keep the position from previous layout, just update the data
          return {
            ...currentNode,
            position: prevNode.position,
            style: prevNode.style,
          };
        }
        // This shouldn't happen if nodesStructureChanged is false, but just in case
        return currentNode;
      });
      prevNodesRef.current = nodes;
      prevResultRef.current = updatedNodes;
      return updatedNodes;
    }

    // Apply layout and cache result
    const result = applyDagreLayout(nodes, edges, options);
    prevNodesRef.current = nodes;
    prevResultRef.current = result;

    return result;
  }, [nodes, edges]); // Remove options from dependencies to prevent infinite loop
}
