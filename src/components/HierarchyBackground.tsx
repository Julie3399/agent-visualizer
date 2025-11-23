import { useMemo } from 'react';
import type { GraphNode } from '../types';

interface HierarchyBackgroundProps {
  nodes: GraphNode[];
}

export function HierarchyBackground({ nodes }: HierarchyBackgroundProps) {
  const zones = useMemo(() => {
    if (nodes.length === 0) return null;

    const agentNodes = nodes.filter(n => n.type === 'agent');
    const taskNodes = nodes.filter(n => n.type === 'task');

    if (agentNodes.length === 0 && taskNodes.length === 0) return null;

    // Calculate bounding boxes for each zone
    const calculateBounds = (nodeList: GraphNode[]) => {
      if (nodeList.length === 0) return null;

      const positions = nodeList.map(n => ({
        x: n.position.x,
        y: n.position.y,
      }));

      const minX = Math.min(...positions.map(p => p.x));
      const maxX = Math.max(...positions.map(p => p.x));
      const minY = Math.min(...positions.map(p => p.y));
      const maxY = Math.max(...positions.map(p => p.y));

      // Add padding around the zone
      const padding = 100;
      return {
        x: minX - padding,
        y: minY - padding,
        width: maxX - minX + 320 + padding * 2, // 320 is approx node width
        height: maxY - minY + 180 + padding * 2, // 180 is approx node height
      };
    };

    const agentZone = calculateBounds(agentNodes);
    const taskZone = calculateBounds(taskNodes);

    return { agentZone, taskZone };
  }, [nodes]);

  if (!zones) return null;

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: -1,
      }}
    >
      {/* Task Pool Zone */}
      {zones.taskZone && (
        <g>
          <rect
            x={zones.taskZone.x}
            y={zones.taskZone.y}
            width={zones.taskZone.width}
            height={zones.taskZone.height}
            fill="rgba(6, 255, 165, 0.03)"
            stroke="rgba(6, 255, 165, 0.3)"
            strokeWidth="2"
            strokeDasharray="10,5"
            rx="16"
          />
          <text
            x={zones.taskZone.x + 20}
            y={zones.taskZone.y + 30}
            fill="rgba(6, 255, 165, 0.8)"
            fontSize="16"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            📋 TASK POOL
          </text>
        </g>
      )}

      {/* Worker Agents Zone */}
      {zones.agentZone && (
        <g>
          <rect
            x={zones.agentZone.x}
            y={zones.agentZone.y}
            width={zones.agentZone.width}
            height={zones.agentZone.height}
            fill="rgba(0, 217, 255, 0.03)"
            stroke="rgba(0, 217, 255, 0.3)"
            strokeWidth="2"
            strokeDasharray="10,5"
            rx="16"
          />
          <text
            x={zones.agentZone.x + 20}
            y={zones.agentZone.y + 30}
            fill="rgba(0, 217, 255, 0.8)"
            fontSize="16"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            👥 WORKER AGENTS
          </text>
        </g>
      )}
    </svg>
  );
}
