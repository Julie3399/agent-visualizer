import { useEffect, useState, useCallback, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import type { NodeTypes } from 'reactflow';
import 'reactflow/dist/style.css';

import { AgentNode } from './nodes/AgentNode';
import { TaskNode } from './nodes/TaskNode';
import { GroupNode } from './nodes/GroupNode';
import { ReasoningNode } from './nodes/ReasoningNode';
import { ActionNode } from './nodes/ActionNode';
import { TaskHeaderNode } from './nodes/TaskHeaderNode';
import { PlaybackControls } from './PlaybackControls';
import { ReActPlaybackControls } from './ReActPlaybackControls';
import { NodeDetailModal } from './NodeDetailModal';
import { CommonQuestions } from './CommonQuestions';
import { ChatPanel } from './ChatPanel';
import { useRealtimeSimulator } from '../hooks/useRealtimeSimulator';
import { useGraphLayout } from '../hooks/useGraphLayout';
import { isReActLog, transformReActToGraph } from '../utils/transformReActLogs';
import type { AgentWorkflowEvent, GraphNode, ReActLog } from '../types';

const nodeTypes: NodeTypes = {
  agent: AgentNode,
  task: TaskNode,
  group: GroupNode,
  reasoning: ReasoningNode,
  action: ActionNode,
  taskHeader: TaskHeaderNode,
};

interface AgentFlowCanvasProps {
  events: AgentWorkflowEvent[] | ReActLog;
  logFileName: string;
}

function AgentFlowCanvasInner({ events, logFileName }: AgentFlowCanvasProps) {
  // Detect if this is ReAct log format
  const isReAct = isReActLog(events);
  const reactFlowInstance = useReactFlow();

  console.log('[AgentFlowCanvas] Log type:', isReAct ? 'ReAct' : 'Workforce');

  // For ReAct logs, transform directly to graph (memoized to prevent infinite loops)
  const reactGraph = useMemo(() => {
    return isReAct ? transformReActToGraph(events as ReActLog) : null;
  }, [isReAct, events]);

  // For Workforce logs, use realtime simulator
  const {
    nodes: simulatedNodes,
    edges: simulatedEdges,
    isPlaying,
    currentEventIndex,
    totalEvents,
    speed,
    progress,
    play,
    pause,
    reset,
    seek,
    setSpeed,
    stepForward,
    stepBackward,
  } = useRealtimeSimulator(isReAct ? [] : (events as CAMELEvent[]), 500);

  console.log('[AgentFlowCanvas] simulatedNodes:', simulatedNodes.length, 'simulatedEdges:', simulatedEdges.length);

  // Get the current nodes and edges based on mode
  const currentNodes = useMemo(() => {
    return isReAct && reactGraph ? reactGraph.nodes : simulatedNodes;
  }, [isReAct, reactGraph, simulatedNodes]);

  const currentEdges = useMemo(() => {
    return isReAct && reactGraph ? reactGraph.edges : simulatedEdges;
  }, [isReAct, reactGraph, simulatedEdges]);

  // ReAct playback state (must be declared before filteredNodes)
  const [reactCurrentStep, setReactCurrentStep] = useState(0);

  // Calculate total steps for ReAct (excluding task header)
  const totalReactSteps = useMemo(() => {
    if (!isReAct || !reactGraph) return 0;
    return reactGraph.nodes.filter(n => n.type !== 'taskHeader').length;
  }, [isReAct, reactGraph]);

  // Filter nodes and edges for ReAct playback
  const filteredNodes = useMemo(() => {
    if (!isReAct || !reactGraph) return currentNodes;

    // Always include task header
    const taskHeader = reactGraph.nodes.filter(n => n.type === 'taskHeader');
    // Tool nodes: only show first reactCurrentStep nodes
    const toolNodes = reactGraph.nodes
      .filter(n => n.type !== 'taskHeader')
      .slice(0, reactCurrentStep);

    return [...taskHeader, ...toolNodes];
  }, [isReAct, reactGraph, currentNodes, reactCurrentStep]);

  const filteredEdges = useMemo(() => {
    if (!isReAct || !reactGraph) return currentEdges;

    const visibleNodeIds = new Set(filteredNodes.map(n => n.id));
    return currentEdges.filter(edge =>
      visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)
    );
  }, [isReAct, reactGraph, currentEdges, filteredNodes]);

  // Apply layout to filtered nodes
  const layoutedNodes = useGraphLayout(filteredNodes, filteredEdges);

  console.log('[AgentFlowCanvas] layoutedNodes:', layoutedNodes.length);

  // Use React Flow's state management for nodes and edges
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Modal state for node details
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);

  // Resizable panel state - initially 50/50 split (horizontal divider)
  const [topPanelHeight, setTopPanelHeight] = useState(50); // percentage
  const [isDragging, setIsDragging] = useState(false);

  // Resizable panel state - left/right split (vertical divider)
  const [leftPanelWidth, setLeftPanelWidth] = useState(70); // percentage
  const [isDraggingVertical, setIsDraggingVertical] = useState(false);

  // Handle node click
  const onNodeClick = useCallback((_event: React.MouseEvent, node: GraphNode) => {
    console.log('[AgentFlowCanvas] Node clicked:', node.type, node.id, node.data);
    // Ignore clicks on group nodes
    if (node.type === 'group') {
      console.log('[AgentFlowCanvas] Ignoring group node click');
      return;
    }
    setSelectedNode(node);
  }, []);

  // Handle resizable divider drag
  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;

    // Get the sidebar container
    const sidebar = document.querySelector('.sidebar-panel');
    if (!sidebar) return;

    const sidebarRect = sidebar.getBoundingClientRect();
    const mouseY = e.clientY - sidebarRect.top;
    const newTopHeight = (mouseY / sidebarRect.height) * 100;

    // Constrain between 20% and 80%
    const constrainedHeight = Math.min(Math.max(newTopHeight, 20), 80);
    setTopPanelHeight(constrainedHeight);
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Handle vertical resizable divider drag (left/right panels)
  const handleVerticalMouseDown = useCallback(() => {
    setIsDraggingVertical(true);
  }, []);

  const handleVerticalMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingVertical) return;

    // Get the main container
    const mainContainer = document.querySelector('.flex-1.flex.h-full') as HTMLElement;
    if (!mainContainer) return;

    const containerRect = mainContainer.getBoundingClientRect();
    const mouseX = e.clientX - containerRect.left;
    const newLeftWidth = (mouseX / containerRect.width) * 100;

    // Constrain between 40% and 80%
    const constrainedWidth = Math.min(Math.max(newLeftWidth, 40), 80);
    setLeftPanelWidth(constrainedWidth);
  }, [isDraggingVertical]);

  const handleVerticalMouseUp = useCallback(() => {
    setIsDraggingVertical(false);
  }, []);

  // Add global mouse event listeners for vertical dragging
  useEffect(() => {
    if (isDraggingVertical) {
      document.addEventListener('mousemove', handleVerticalMouseMove);
      document.addEventListener('mouseup', handleVerticalMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleVerticalMouseMove);
        document.removeEventListener('mouseup', handleVerticalMouseUp);
      };
    }
  }, [isDraggingVertical, handleVerticalMouseMove, handleVerticalMouseUp]);

  // Update nodes and edges when they change
  useEffect(() => {
    console.log('[AgentFlowCanvas] Updating nodes:', layoutedNodes.length, 'edges:', filteredEdges.length);
    setNodes(layoutedNodes);
    setEdges(filteredEdges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutedNodes, filteredEdges]);

  // Initialize ReAct step to show all steps by default
  useEffect(() => {
    if (isReAct && totalReactSteps > 0) {
      setReactCurrentStep(totalReactSteps);
    }
  }, [isReAct, totalReactSteps]);

  // Trigger fitView for ReAct nodes after they're loaded
  useEffect(() => {
    if (isReAct && nodes.length > 0) {
      console.log('[AgentFlowCanvas] Triggering fitView for', nodes.length, 'ReAct nodes');
      setTimeout(() => {
        reactFlowInstance.fitView({ padding: 0.2, duration: 800 });
      }, 100);
    }
  }, [isReAct, nodes.length, reactFlowInstance]);

  console.log('[AgentFlowCanvas] Rendering with nodes:', nodes.length, 'edges:', edges.length);

  // Show loading state only if no nodes yet
  const hasData = isReAct ? (reactGraph?.nodes.length || 0) > 0 : (events as CAMELEvent[]).length > 0;
  if (nodes.length === 0 && hasData) {
    return (
      <div className="h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-primary)' }}>
          <h2 style={{ color: 'var(--accent-cyan)', fontSize: '24px', marginBottom: '10px' }}>
            Loading Agent Visualizer...
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Rendering {isReAct ? 'ReAct flow' : 'workflow'} graph
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col scanlines" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div
        className="px-6 py-3 border-b"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--bg-tertiary)',
        }}
      >
        <h1 className="text-xl font-bold" style={{ color: 'var(--accent-cyan)' }}>
          Agent Glass Box Visualizer
        </h1>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
          Real-time visualization of agent reasoning and execution
        </p>
      </div>

      {/* Playback Controls (only for Workforce logs) */}
      {!isReAct && (
        <PlaybackControls
          isPlaying={isPlaying}
          currentEventIndex={currentEventIndex}
          totalEvents={totalEvents}
          speed={speed}
          progress={progress}
          onPlay={play}
          onPause={pause}
          onReset={reset}
          onSeek={seek}
          onSpeedChange={setSpeed}
          onStepForward={stepForward}
          onStepBackward={stepBackward}
        />
      )}

      {/* ReAct Playback Controls (only for ReAct logs) */}
      {isReAct && (
        <ReActPlaybackControls
          currentStep={reactCurrentStep}
          totalSteps={totalReactSteps}
          onStepChange={setReactCurrentStep}
        />
      )}

      {/* Main Content: Three-Panel Layout */}
      <div className="flex-1 flex" style={{ minHeight: 0 }}>
        {/* Left Panel: Agent DAG Visualization */}
        <div className="graph-panel" style={{ width: `${leftPanelWidth}%` }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            minZoom={0.1}
            maxZoom={2}
            defaultEdgeOptions={{
              animated: true, // Enable flowing animations
              style: { strokeWidth: 2 },
            }}
          >
            <Background
              color="var(--accent-cyan)"
              style={{ opacity: 0.1 }}
              gap={20}
            />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                if (node.type === 'agent') return 'var(--accent-cyan)';
                const taskNode = node as any;
                if (taskNode.data?.state === 'completed') return 'var(--accent-mint)';
                if (taskNode.data?.state === 'running') return 'var(--accent-cyan)';
                if (taskNode.data?.state === 'failed') return 'var(--accent-magenta)';
                return 'var(--text-tertiary)';
              }}
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--bg-tertiary)',
              }}
            />
          </ReactFlow>
        </div>

        {/* Vertical Resizable Divider */}
        <div
          className="resize-divider-vertical"
          onMouseDown={handleVerticalMouseDown}
          style={{
            width: '8px',
            height: '100%',
            background: isDraggingVertical ? 'var(--accent-cyan)' : 'var(--bg-tertiary)',
            cursor: 'ew-resize',
            borderLeft: '1px solid var(--bg-tertiary)',
            borderRight: '1px solid var(--bg-tertiary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: isDraggingVertical ? 'none' : 'background 0.2s',
            userSelect: 'none',
          }}
        >
          <div
            style={{
              width: '3px',
              height: '40px',
              background: isDraggingVertical ? 'var(--accent-mint)' : 'var(--text-tertiary)',
              borderRadius: '2px',
              transition: isDraggingVertical ? 'none' : 'background 0.2s',
            }}
          />
        </div>

        {/* Right Panel: Set by User & Chat */}
        <div className="sidebar-panel" style={{ width: `${100 - leftPanelWidth}%` }}>
          {/* AI Analysis Panel */}
          <div style={{ height: `${topPanelHeight}%`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <CommonQuestions logFileName={logFileName} />
          </div>

          {/* Resizable Divider */}
          <div
            className="resize-divider"
            onMouseDown={handleMouseDown}
            style={{
              height: '8px',
              background: isDragging ? 'var(--accent-cyan)' : 'var(--bg-tertiary)',
              cursor: 'ns-resize',
              borderTop: '1px solid var(--bg-tertiary)',
              borderBottom: '1px solid var(--bg-tertiary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: isDragging ? 'none' : 'background 0.2s',
              userSelect: 'none',
            }}
          >
            <div
              style={{
                width: '40px',
                height: '3px',
                background: isDragging ? 'var(--accent-mint)' : 'var(--text-tertiary)',
                borderRadius: '2px',
                transition: isDragging ? 'none' : 'background 0.2s',
              }}
            />
          </div>

          {/* Chat Panel */}
          <div style={{ height: `${100 - topPanelHeight}%`, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <ChatPanel logFileName={logFileName} />
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div
        className="px-6 py-3 border-t flex items-center justify-between text-xs"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--bg-tertiary)',
          color: 'var(--text-tertiary)',
        }}
      >
        {isReAct ? (
          // ReAct stats
          <div className="flex items-center gap-4">
            <span className="font-mono">
              🧠 {nodes.filter((n) => n.type === 'reasoning').length} Reasoning Steps
            </span>
            <span className="font-mono">
              ⚡ {nodes.filter((n) => n.type === 'action').length} Actions
            </span>
            <span className="font-mono">
              🔗 {edges.length} Connections
            </span>
          </div>
        ) : (
          // Workforce stats
          <>
            <div className="flex items-center gap-4">
              <span className="font-mono">
                👥 {nodes.filter((n) => n.type === 'agent').length} Agents Discovered
              </span>
              <span className="font-mono">
                📋 {nodes.filter((n) => n.type === 'task').length} Tasks Unlocked
              </span>
              <span className="font-mono">
                🔗 {edges.length} Connections
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="font-mono px-2 py-1 rounded text-[10px]"
                style={{
                  background: 'var(--bg-tertiary)',
                  color: 'var(--accent-mint)'
                }}
              >
                ✓ {nodes.filter((n) => n.type === 'task' && (n.data as any).state === 'completed').length} Completed
              </span>
              <span
                className="font-mono px-2 py-1 rounded text-[10px]"
                style={{
                  background: 'var(--bg-tertiary)',
                  color: 'var(--accent-cyan)'
                }}
              >
                ▶ {nodes.filter((n) => n.type === 'task' && (n.data as any).state === 'running').length} Running
              </span>
            </div>
          </>
        )}
      </div>

      {/* Node Detail Modal */}
      <NodeDetailModal
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}

// Wrap with ReactFlowProvider to enable useReactFlow hook
export function AgentFlowCanvas(props: AgentFlowCanvasProps) {
  return (
    <ReactFlowProvider>
      <AgentFlowCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
