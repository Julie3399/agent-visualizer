import { memo } from 'react';
import type { NodeProps } from 'reactflow';
import { FileText, Calendar } from 'lucide-react';

export interface TaskHeaderNodeData {
  task: string;
  timestamp?: string;
  pattern?: string;
}

function TaskHeaderNodeComponent({ data }: NodeProps<TaskHeaderNodeData>) {
  return (
    <div
      className="px-6 py-4 rounded-xl border-2 shadow-2xl"
      style={{
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
        borderColor: 'var(--accent-mint)',
        boxShadow: '0 8px 24px rgba(0, 217, 255, 0.3)',
        width: '500px',
        minHeight: '100px'
      }}
    >
      {/* Header with icon */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="p-2 rounded-lg"
          style={{
            background: 'var(--accent-mint)30',
            border: '1px solid var(--accent-mint)'
          }}
        >
          <FileText size={24} style={{ color: 'var(--accent-mint)' }} />
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
            Task
          </h3>
          {data.pattern && (
            <p className="text-xs font-mono" style={{ color: 'var(--accent-purple)' }}>
              {data.pattern}
            </p>
          )}
        </div>
      </div>

      {/* Task description */}
      <div
        className="text-lg font-semibold leading-relaxed mb-2"
        style={{
          color: 'var(--text-primary)',
        }}
      >
        {data.task}
      </div>

      {/* Timestamp if available */}
      {data.timestamp && (
        <div className="flex items-center gap-2 mt-3">
          <Calendar size={14} style={{ color: 'var(--text-tertiary)' }} />
          <span className="text-xs font-mono" style={{ color: 'var(--text-tertiary)' }}>
            {new Date(data.timestamp).toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );
}

export const TaskHeaderNode = memo(TaskHeaderNodeComponent);
