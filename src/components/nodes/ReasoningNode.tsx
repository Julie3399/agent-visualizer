import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Brain } from 'lucide-react';

export interface ReasoningNodeData {
  tool_name: string;
  content: string;
  index: number;
  timestamp?: string;
}

// Color mapping for different reasoning tools
const REASONING_COLORS: Record<string, string> = {
  plan: '#7c3aed', // Vibrant purple for planning
  think: '#2563eb', // Blue for thinking
  contemplate: '#0891b2', // Cyan for contemplation
  critique: '#f59e0b', // Yellow/amber for critique
  synthesize: '#059669', // Green for synthesis
  reflect: '#ea580c', // Orange for reflection
  hypothesize: '#8b5cf6', // Light purple for hypothesizing
};

function ReasoningNodeComponent({ data }: NodeProps<ReasoningNodeData>) {
  // Get color based on tool name, fallback to default purple
  const color = REASONING_COLORS[data.tool_name] || '#8338ec';

  // Get reasoning type label
  const getReasoningLabel = (toolName: string) => {
    const labels: Record<string, string> = {
      plan: 'Planning',
      think: 'Thinking',
      hypothesize: 'Hypothesis',
      contemplate: 'Contemplation',
      critique: 'Critique',
      synthesize: 'Synthesis',
      reflect: 'Reflection',
    };
    return labels[toolName] || toolName;
  };

  // Truncate content for preview
  const getContentPreview = (content: string) => {
    const maxLength = 80;
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div
      className="px-4 py-3 rounded-lg border-2 shadow-lg"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: color,
        boxShadow: `0 4px 12px ${color}40`,
        width: '300px',
        minHeight: '100px',
      }}
      title={`${getReasoningLabel(data.tool_name)}\n\n${data.content}`}
    >
      {/* Header with brain icon + reasoning type */}
      <div className="flex items-center gap-3 mb-2">
        <div
          className="p-2 rounded"
          style={{
            background: `${color}25`,
            border: `1.5px solid ${color}`,
          }}
        >
          <Brain size={20} style={{ color }} />
        </div>
        <div className="flex-1">
          <div className="font-bold text-sm" style={{ color }}>
            🧠 {getReasoningLabel(data.tool_name)}
          </div>
          <div
            className="text-xs font-mono mt-0.5"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Step {data.index}
          </div>
        </div>
      </div>

      {/* Content preview */}
      <div
        className="text-xs leading-relaxed p-2 rounded"
        style={{
          background: `${color}15`,
          color: 'var(--text-secondary)',
          border: `1px solid ${color}30`,
        }}
      >
        {getContentPreview(data.content)}
      </div>

      {/* Top handle for vertical connections */}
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
      {/* Bottom handle for vertical connections */}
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
      {/* Right handle for horizontal connections to actions */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
      {/* Left handle for horizontal connections from actions */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{
          background: color,
          width: 10,
          height: 10,
        }}
      />
    </div>
  );
}

export const ReasoningNode = memo(ReasoningNodeComponent);
