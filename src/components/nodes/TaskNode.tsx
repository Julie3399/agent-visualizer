import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { CheckCircle2, Clock, XCircle, Circle } from 'lucide-react';
import type { TaskNodeData } from '../../types';
import { getTaskStateColor } from '../../utils/transformLogs';

function TaskNodeComponent({ data }: NodeProps<TaskNodeData>) {
  const color = getTaskStateColor(data.state);

  const StateIcon = {
    pending: Circle,
    running: Clock,
    completed: CheckCircle2,
    failed: XCircle,
  }[data.state];

  // Extract first sentence or 40 characters for compact view
  const getShortDescription = (desc: string) => {
    const firstSentence = desc.split(/[.!?]/)[0];
    return firstSentence.length > 45
      ? firstSentence.substring(0, 45) + '...'
      : firstSentence;
  };

  return (
    <div
      className={`px-4 py-3 rounded-lg border-2 shadow-lg transition-all ${
        data.state === 'running' ? 'running' : ''
      }`}
      style={{
        background: 'var(--bg-secondary)',
        borderColor: color,
        boxShadow: `0 4px 12px ${color}40`,
        width: '280px',
        minHeight: '100px'
      }}
      title={data.description} // Show full description on hover
    >
      {/* Header: Large Task ID + Status */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <StateIcon size={18} style={{ color }} />
          <span className="font-mono text-lg font-bold" style={{ color }}>
            {data.task_id}
          </span>
        </div>
        <div
          className="text-xs font-bold px-2 py-0.5 rounded"
          style={{
            background: `${color}25`,
            color: color,
            border: `1.5px solid ${color}`
          }}
        >
          {data.state.toUpperCase()}
        </div>
      </div>

      {/* Description - larger and clearer */}
      <div
        className="text-sm leading-snug font-medium"
        style={{
          color: 'var(--text-primary)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical'
        }}
      >
        {getShortDescription(data.description)}
      </div>

      {/* Completion indicator for completed tasks */}
      {data.state === 'completed' && (
        <div className="mt-2 text-xs font-semibold" style={{ color: 'var(--accent-mint)' }}>
          ✓ Completed
        </div>
      )}

      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
      <Handle
        type="target"
        position={Position.Bottom}
        id="bottom"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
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

export const TaskNode = memo(TaskNodeComponent);
