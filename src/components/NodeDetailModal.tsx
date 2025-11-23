import { createPortal } from 'react-dom';
import { X, User, CheckCircle2, Clock, XCircle, Circle, Brain, Zap, FileText } from 'lucide-react';
import type { GraphNode } from '../types';

interface NodeDetailModalProps {
  node: GraphNode | null;
  onClose: () => void;
}

// Color mapping for different reasoning tools (same as ReasoningNode)
const REASONING_COLORS: Record<string, string> = {
  plan: '#7c3aed', // Vibrant purple for planning
  think: '#2563eb', // Blue for thinking
  contemplate: '#0891b2', // Cyan for contemplation
  critique: '#f59e0b', // Yellow/amber for critique
  synthesize: '#059669', // Green for synthesis
  reflect: '#ea580c', // Orange for reflection
  hypothesize: '#8b5cf6', // Light purple for hypothesizing
};

export function NodeDetailModal({ node, onClose }: NodeDetailModalProps) {
  if (!node) return null;

  const isAgent = node.type === 'agent';
  const isReasoning = node.type === 'reasoning';
  const isAction = node.type === 'action';
  const isTaskHeader = node.type === 'taskHeader';
  // const isTask = !isAgent && !isReasoning && !isAction && !isTaskHeader;
  const data: any = node.data;

  // Get the color for reasoning nodes based on tool_name
  const reasoningColor = isReasoning && data.tool_name
    ? REASONING_COLORS[data.tool_name] || '#8338ec'
    : '#8338ec';

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center z-50"
      style={{ background: 'rgba(0, 0, 0, 0.8)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-w-4xl w-full mx-4 rounded-xl border-2 shadow-2xl"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: isAgent ? 'var(--accent-cyan)' :
                       isReasoning ? reasoningColor :
                       isAction ? 'var(--accent-cyan)' :
                       isTaskHeader ? 'var(--accent-mint)' :
                       'var(--accent-mint)',
          boxShadow: `0 0 40px ${isAgent ? 'var(--accent-cyan)' :
                                  isReasoning ? reasoningColor :
                                  isAction ? 'var(--accent-cyan)' :
                                  isTaskHeader ? 'var(--accent-mint)' :
                                  'var(--accent-mint)'}60`,
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between"
          style={{
            background: `${isAgent ? 'var(--accent-cyan)' :
                          isReasoning ? reasoningColor :
                          isAction ? 'var(--accent-cyan)' :
                          isTaskHeader ? 'var(--accent-mint)' :
                          'var(--accent-mint)'}20`,
            borderColor: 'var(--bg-tertiary)'
          }}
        >
          <div className="flex items-center gap-3">
            {isAgent ? (
              <>
                <div
                  className="p-2 rounded"
                  style={{
                    background: 'var(--accent-cyan)30',
                    border: '1px solid var(--accent-cyan)'
                  }}
                >
                  <User size={24} style={{ color: 'var(--accent-cyan)' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--accent-cyan)' }}>
                    Agent Details
                  </h2>
                  <p className="text-xs font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    ID: {data.worker_id}
                  </p>
                </div>
              </>
            ) : isReasoning ? (
              <>
                <div
                  className="p-2 rounded"
                  style={{
                    background: `${reasoningColor}30`,
                    border: `1px solid ${reasoningColor}`
                  }}
                >
                  <Brain size={24} style={{ color: reasoningColor }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: reasoningColor }}>
                    Reasoning: {data.tool_name}
                  </h2>
                  <p className="text-xs font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    Step #{data.index}
                  </p>
                </div>
              </>
            ) : isAction ? (
              <>
                <div
                  className="p-2 rounded"
                  style={{
                    background: 'var(--accent-cyan)30',
                    border: '1px solid var(--accent-cyan)'
                  }}
                >
                  <Zap size={24} style={{ color: 'var(--accent-cyan)' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--accent-cyan)' }}>
                    Action: {data.tool_name}
                  </h2>
                  <p className="text-xs font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    Step #{data.index}
                  </p>
                </div>
              </>
            ) : isTaskHeader ? (
              <>
                <div
                  className="p-2 rounded"
                  style={{
                    background: 'var(--accent-mint)30',
                    border: '1px solid var(--accent-mint)'
                  }}
                >
                  <FileText size={24} style={{ color: 'var(--accent-mint)' }} />
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--accent-mint)' }}>
                    Task Overview
                  </h2>
                  {data.pattern && (
                    <p className="text-xs font-mono" style={{ color: 'var(--accent-purple)' }}>
                      {data.pattern}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div
                  className="p-2 rounded"
                  style={{
                    background: 'var(--accent-mint)30',
                    border: '1px solid var(--accent-mint)'
                  }}
                >
                  {data.state === 'pending' && <Circle size={24} style={{ color: 'var(--text-tertiary)' }} />}
                  {data.state === 'running' && <Clock size={24} style={{ color: 'var(--accent-cyan)' }} />}
                  {data.state === 'completed' && <CheckCircle2 size={24} style={{ color: 'var(--accent-mint)' }} />}
                  {data.state === 'failed' && <XCircle size={24} style={{ color: 'var(--accent-magenta)' }} />}
                </div>
                <div>
                  <h2 className="text-xl font-bold" style={{ color: 'var(--accent-mint)' }}>
                    Task {data.task_id}
                  </h2>
                  <span
                    className="text-xs font-mono px-2 py-0.5 rounded"
                    style={{
                      background: `${data.state === 'completed' ? 'var(--accent-mint)' :
                                   data.state === 'running' ? 'var(--accent-cyan)' :
                                   data.state === 'failed' ? 'var(--accent-magenta)' : 'var(--text-tertiary)'}20`,
                      color: data.state === 'completed' ? 'var(--accent-mint)' :
                             data.state === 'running' ? 'var(--accent-cyan)' :
                             data.state === 'failed' ? 'var(--accent-magenta)' : 'var(--text-tertiary)',
                      border: `1px solid ${data.state === 'completed' ? 'var(--accent-mint)' :
                                           data.state === 'running' ? 'var(--accent-cyan)' :
                                           data.state === 'failed' ? 'var(--accent-magenta)' : 'var(--text-tertiary)'}`
                    }}
                  >
                    {data.state.toUpperCase()}
                  </span>
                </div>
              </>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-opacity-20 hover:bg-white transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X size={24} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div
          className="px-6 py-6 space-y-4"
          style={{
            overflowY: 'auto',
            flex: 1,
            paddingBottom: '2rem'
          }}
        >
          {isReasoning ? (
            <>
              {/* Tool Name */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: reasoningColor }}>
                  Tool Name
                </h3>
                <span
                  className="text-sm font-mono px-3 py-1 rounded"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: reasoningColor,
                    border: `1px solid ${reasoningColor}`
                  }}
                >
                  {data.tool_name}
                </span>
              </div>

              {/* Thinking Content */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: reasoningColor }}>
                  Thinking Process
                </h3>
                <div
                  className="text-sm leading-relaxed p-4 rounded"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                    borderLeft: `3px solid ${reasoningColor}`,
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {data.content}
                </div>
              </div>

              {/* Step Index */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: reasoningColor }}>
                  Step Index
                </h3>
                <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                  #{data.index}
                </p>
              </div>
            </>
          ) : isAction ? (
            <>
              {/* Tool Name */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Tool Name
                </h3>
                <span
                  className="text-sm font-mono px-3 py-1 rounded"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--accent-cyan)',
                    border: '1px solid var(--accent-cyan)'
                  }}
                >
                  {data.tool_name}
                </span>
              </div>

              {/* Tool Arguments */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Arguments
                </h3>
                <pre
                  className="text-xs p-4 rounded overflow-x-auto"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                    borderLeft: '3px solid var(--accent-cyan)',
                    fontFamily: 'monospace'
                  }}
                >
                  {JSON.stringify(data.arguments, null, 2)}
                </pre>
              </div>

              {/* Execution Result */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Result
                </h3>
                <div
                  className="text-sm leading-relaxed p-4 rounded"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--text-secondary)',
                    borderLeft: '3px solid var(--accent-cyan)',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {data.result}
                </div>
              </div>

              {/* Step Index */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Step Index
                </h3>
                <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                  #{data.index}
                </p>
              </div>
            </>
          ) : isAgent ? (
            <>
              {/* Agent Role */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Role
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {data.role}
                </p>
              </div>

              {/* Worker Type */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Worker Type
                </h3>
                <span
                  className="text-sm font-mono px-3 py-1 rounded"
                  style={{
                    background: 'var(--bg-tertiary)',
                    color: 'var(--accent-cyan)',
                    border: '1px solid var(--accent-cyan)'
                  }}
                >
                  {data.worker_type}
                </span>
              </div>

              {/* Timestamp */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-cyan)' }}>
                  Created At
                </h3>
                <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                  {new Date(data.timestamp).toLocaleString()}
                </p>
              </div>
            </>
          ) : isTaskHeader ? (
            <>
              {/* Task Description */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                  Task Description
                </h3>
                <p
                  className="text-lg font-semibold leading-relaxed"
                  style={{
                    color: 'var(--text-primary)',
                  }}
                >
                  {data.task}
                </p>
              </div>

              {/* Pattern */}
              {data.pattern && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-purple)' }}>
                    Pattern
                  </h3>
                  <span
                    className="text-sm font-mono px-3 py-1 rounded"
                    style={{
                      background: 'var(--bg-tertiary)',
                      color: 'var(--accent-purple)',
                      border: '1px solid var(--accent-purple)'
                    }}
                  >
                    {data.pattern}
                  </span>
                </div>
              )}

              {/* Timestamp */}
              {data.timestamp && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                    Timestamp
                  </h3>
                  <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    {new Date(data.timestamp).toLocaleString()}
                  </p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Task Description */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                  Description
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{
                    color: 'var(--text-secondary)',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                >
                  {data.description}
                </p>
              </div>

              {/* Result Summary */}
              {data.result_summary && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                    Result
                  </h3>
                  <div
                    className="text-sm leading-relaxed p-3 rounded"
                    style={{
                      background: 'var(--bg-tertiary)',
                      color: 'var(--accent-mint)',
                      borderLeft: '3px solid var(--accent-mint)',
                      whiteSpace: 'pre-wrap',
                      wordWrap: 'break-word'
                    }}
                  >
                    {data.result_summary}
                  </div>
                </div>
              )}

              {/* Metrics */}
              {(data.processing_time_seconds || data.token_usage) && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                    Metrics
                  </h3>
                  <div className="flex gap-4">
                    {data.processing_time_seconds && (
                      <div
                        className="px-3 py-2 rounded"
                        style={{ background: 'var(--bg-tertiary)' }}
                      >
                        <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          Processing Time
                        </div>
                        <div className="text-lg font-mono" style={{ color: 'var(--accent-cyan)' }}>
                          {data.processing_time_seconds.toFixed(2)}s
                        </div>
                      </div>
                    )}
                    {data.token_usage && (
                      <div
                        className="px-3 py-2 rounded"
                        style={{ background: 'var(--bg-tertiary)' }}
                      >
                        <div className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          Token Usage
                        </div>
                        <div className="text-lg font-mono" style={{ color: 'var(--accent-purple)' }}>
                          {data.token_usage} tokens
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Worker Assignment */}
              {data.worker_id && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                    Assigned Worker
                  </h3>
                  <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    {data.worker_id}
                  </p>
                </div>
              )}

              {/* Parent Task */}
              {data.parent_task_id && (
                <div>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                    Parent Task
                  </h3>
                  <p className="text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                    Task {data.parent_task_id}
                  </p>
                </div>
              )}

              {/* Timestamps */}
              <div>
                <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--accent-mint)' }}>
                  Timeline
                </h3>
                <div className="space-y-1 text-sm font-mono" style={{ color: 'var(--text-tertiary)' }}>
                  <div>Created: {new Date(data.timestamp).toLocaleString()}</div>
                  {data.completed_at && (
                    <div>Completed: {new Date(data.completed_at).toLocaleString()}</div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
