import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { User } from 'lucide-react';
import type { AgentNodeData } from '../../types';

function AgentNodeComponent({ data }: NodeProps<AgentNodeData>) {
  const color = '#00d9ff'; // Cyan - all agents use same color

  // Extract role keywords (e.g., "researcher", "analyst", "writer")
  const getRoleKeyword = (role: string) => {
    const keywords = role.toLowerCase().match(/researcher|analyst|writer|developer|designer|manager/);
    return keywords ? keywords[0] : 'worker';
  };

  return (
    <div
      className="px-4 py-3 rounded-lg border-2 shadow-lg"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: color,
        boxShadow: `0 4px 12px ${color}40`,
        width: '240px',
        minHeight: '90px'
      }}
      title={`${data.role}\nID: ${data.worker_id}`} // Show full info on hover
    >
      {/* Header with prominent icon + role */}
      <div className="flex items-center gap-3 mb-2">
        <div
          className="p-2 rounded"
          style={{
            background: `${color}25`,
            border: `1.5px solid ${color}`
          }}
        >
          <User size={20} style={{ color }} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-base capitalize" style={{ color }}>
            {getRoleKeyword(data.role)}
          </div>
          <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
            {data.worker_id.substring(0, 8)}...
          </div>
        </div>
      </div>

      {/* Worker type badge */}
      <div
        className="text-xs font-semibold text-center py-1.5 rounded"
        style={{
          background: `${color}20`,
          color: color,
          border: `1.5px solid ${color}50`
        }}
      >
        {data.worker_type}
      </div>

      <Handle
        type="source"
        position={Position.Top}
        id="top"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
    </div>
  );
}

export const AgentNode = memo(AgentNodeComponent);
