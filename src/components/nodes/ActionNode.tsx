import { memo } from 'react';
import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';
import { Zap, Search, Calculator, Globe } from 'lucide-react';

export interface ActionNodeData {
  tool_name: string;
  arguments: Record<string, any>;
  result: string;
  index: number;
  timestamp?: string;
}

function ActionNodeComponent({ data }: NodeProps<ActionNodeData>) {
  const color = '#00d9ff'; // Cyan for actions

  // Get icon for tool type
  const getToolIcon = (toolName: string) => {
    if (toolName.includes('search')) return <Search size={20} style={{ color }} />;
    if (toolName.includes('math')) return <Calculator size={20} style={{ color }} />;
    if (toolName.includes('wiki') || toolName.includes('google')) return <Globe size={20} style={{ color }} />;
    return <Zap size={20} style={{ color }} />;
  };

  // Get display name for tool
  const getToolDisplayName = (toolName: string) => {
    const names: Record<string, string> = {
      search_wiki: 'Wikipedia Search',
      search_google: 'Google Search',
      search_duckduckgo: 'DuckDuckGo Search',
      math_add: 'Addition',
      math_subtract: 'Subtraction',
      math_multiply: 'Multiplication',
      math_divide: 'Division',
    };
    return names[toolName] || toolName.replace(/_/g, ' ');
  };

  // Format arguments for display
  const formatArguments = (args: Record<string, any>) => {
    const entries = Object.entries(args);
    if (entries.length === 0) return 'No arguments';

    const [key, value] = entries[0];
    const valueStr = String(value);
    const maxLength = 60;

    if (valueStr.length > maxLength) {
      return `${key}: ${valueStr.substring(0, maxLength)}...`;
    }
    return `${key}: ${valueStr}`;
  };

  // Check if action failed
  const isFailed = data.result && data.result.includes('Tool execution failed');

  return (
    <div
      className="px-4 py-3 rounded-lg border-2 shadow-lg"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: isFailed ? '#ff006e' : color,
        boxShadow: `0 4px 12px ${isFailed ? '#ff006e40' : color + '40'}`,
        width: '300px',
        minHeight: '100px',
      }}
      title={`${getToolDisplayName(data.tool_name)}\n\nArguments: ${JSON.stringify(data.arguments, null, 2)}\n\nResult: ${data.result}`}
    >
      {/* Header with tool icon + name */}
      <div className="flex items-center gap-3 mb-2">
        <div
          className="p-2 rounded"
          style={{
            background: isFailed ? '#ff006e25' : `${color}25`,
            border: `1.5px solid ${isFailed ? '#ff006e' : color}`,
          }}
        >
          {getToolIcon(data.tool_name)}
        </div>
        <div className="flex-1">
          <div className="font-bold text-sm" style={{ color: isFailed ? '#ff006e' : color }}>
            ⚡ {getToolDisplayName(data.tool_name)}
          </div>
          <div
            className="text-xs font-mono mt-0.5"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Step {data.index}
          </div>
        </div>
      </div>

      {/* Arguments */}
      <div
        className="text-xs p-2 rounded mb-2"
        style={{
          background: `${color}15`,
          color: 'var(--text-secondary)',
          border: `1px solid ${color}30`,
        }}
      >
        <span className="font-semibold" style={{ color }}>Args:</span> {formatArguments(data.arguments)}
      </div>

      {/* Result indicator */}
      {isFailed ? (
        <div
          className="text-xs font-semibold text-center py-1.5 rounded"
          style={{
            background: '#ff006e20',
            color: '#ff006e',
            border: '1.5px solid #ff006e50',
          }}
        >
          ❌ Failed
        </div>
      ) : (
        <div
          className="text-xs font-semibold text-center py-1.5 rounded"
          style={{
            background: '#06ffa520',
            color: '#06ffa5',
            border: '1.5px solid #06ffa550',
          }}
        >
          ✓ Success
        </div>
      )}

      {/* Top handle for vertical connections */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        style={{
          background: isFailed ? '#ff006e' : color,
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
          background: isFailed ? '#ff006e' : color,
          width: 10,
          height: 10,
        }}
      />
      {/* Left handle for horizontal connections from reasoning */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        style={{
          background: isFailed ? '#ff006e' : color,
          width: 10,
          height: 10,
        }}
      />
      {/* Right handle for horizontal connections to reasoning */}
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        style={{
          background: isFailed ? '#ff006e' : color,
          width: 10,
          height: 10,
        }}
      />
    </div>
  );
}

export const ActionNode = memo(ActionNodeComponent);
