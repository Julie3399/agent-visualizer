import { memo } from 'react';
import type { NodeProps } from 'reactflow';

interface GroupNodeData {
  label: string;
  color: string;
  icon: string;
}

function GroupNodeComponent({ data }: NodeProps<GroupNodeData>) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        border: `2px dashed ${data.color}`,
        borderRadius: '16px',
        background: `${data.color}18`,
        padding: '20px',
        position: 'relative',
        pointerEvents: 'none', // Allow clicks to pass through to child nodes
      }}
    >
      {/* Group Label */}
      <div
        style={{
          position: 'absolute',
          top: '-12px',
          left: '20px',
          padding: '4px 12px',
          background: 'var(--bg-secondary)',
          border: `2px solid ${data.color}`,
          borderRadius: '8px',
          fontSize: '14px',
          fontWeight: 600,
          color: data.color,
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {data.icon} {data.label}
      </div>
    </div>
  );
}

export const GroupNode = memo(GroupNodeComponent);
