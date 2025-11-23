import { useState, useEffect, useCallback, useRef } from 'react';
import type { AgentWorkflowEvent, GraphNode, GraphEdge } from '../types';
import { transformEventsToGraph } from '../utils/transformLogs';

export interface RealtimeSimulatorResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
  isPlaying: boolean;
  currentEventIndex: number;
  totalEvents: number;
  speed: number;
  progress: number; // 0-100
  play: () => void;
  pause: () => void;
  reset: () => void;
  seek: (index: number) => void;
  setSpeed: (speed: number) => void;
  stepForward: () => void;
  stepBackward: () => void;
}

/**
 * Hook to simulate realtime event playback
 * @param events - Array of agent workflow events
 * @param initialSpeed - Initial playback speed in milliseconds per event
 */
export function useRealtimeSimulator(
  events: AgentWorkflowEvent[],
  initialSpeed: number = 500
): RealtimeSimulatorResult {
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(initialSpeed);
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [initialized, setInitialized] = useState(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Process events up to current index
  const processEventsUpTo = useCallback((index: number) => {
    const eventsToProcess = events.slice(0, Math.min(index + 1, events.length));
    console.log('[processEventsUpTo] Processing', eventsToProcess.length, 'events up to index', index);
    const { nodes: newNodes, edges: newEdges } = transformEventsToGraph(eventsToProcess);
    console.log('[processEventsUpTo] Generated', newNodes.length, 'nodes and', newEdges.length, 'edges');

    // Only update if actually changed to prevent infinite loops
    setNodes(prev => {
      // Check if nodes changed - compare both IDs and data
      if (prev.length === newNodes.length) {
        const hasChanged = newNodes.some((newNode, i) => {
          const prevNode = prev[i];
          return !prevNode ||
                 prevNode.id !== newNode.id ||
                 JSON.stringify(prevNode.data) !== JSON.stringify(newNode.data) ||
                 prevNode.className !== newNode.className;
        });
        if (!hasChanged) {
          return prev; // Return same reference if nothing changed
        }
      }
      return newNodes;
    });

    setEdges(prev => {
      if (prev.length === newEdges.length && prev.every((e, i) => e.id === newEdges[i]?.id)) {
        return prev;
      }
      return newEdges;
    });
  }, [events]);

  // Initialize at the beginning (index 0) to show workflow from the start
  useEffect(() => {
    if (!initialized && events.length > 0) {
      console.log('[useRealtimeSimulator] Initializing at start with', events.length, 'total events');
      processEventsUpTo(0); // Start from first event
      setCurrentEventIndex(0);
      setInitialized(true);
      console.log('[useRealtimeSimulator] Initialization complete - ready for playback');
    }
  }, [initialized, events.length, processEventsUpTo]);

  // Playback loop
  useEffect(() => {
    if (isPlaying && currentEventIndex < events.length) {
      timerRef.current = setTimeout(() => {
        const nextIndex = currentEventIndex + 1;
        setCurrentEventIndex(nextIndex);
        processEventsUpTo(nextIndex);

        // Auto-pause when reaching the end
        if (nextIndex >= events.length) {
          setIsPlaying(false);
        }
      }, speed);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentEventIndex, events.length, speed, processEventsUpTo]);

  // Play
  const play = useCallback(() => {
    if (currentEventIndex >= events.length) {
      // If at the end, reset and play from start
      setCurrentEventIndex(0);
      processEventsUpTo(0);
    }
    setIsPlaying(true);
  }, [currentEventIndex, events.length, processEventsUpTo]);

  // Pause
  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  // Reset to beginning
  const reset = useCallback(() => {
    setIsPlaying(false);
    setInitialized(false);
    setCurrentEventIndex(0);
    setNodes([]);
    setEdges([]);
  }, []);

  // Seek to specific event index
  const seek = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, events.length - 1));
    setCurrentEventIndex(clampedIndex);
    processEventsUpTo(clampedIndex);
    setIsPlaying(false);
  }, [events.length, processEventsUpTo]);

  // Step forward by one event
  const stepForward = useCallback(() => {
    if (currentEventIndex < events.length - 1) {
      const nextIndex = currentEventIndex + 1;
      setCurrentEventIndex(nextIndex);
      processEventsUpTo(nextIndex);
    }
  }, [currentEventIndex, events.length, processEventsUpTo]);

  // Step backward by one event
  const stepBackward = useCallback(() => {
    if (currentEventIndex > 0) {
      const prevIndex = currentEventIndex - 1;
      setCurrentEventIndex(prevIndex);
      processEventsUpTo(prevIndex);
    }
  }, [currentEventIndex, processEventsUpTo]);

  // Calculate progress percentage
  const progress = events.length > 0
    ? (currentEventIndex / events.length) * 100
    : 0;

  return {
    nodes,
    edges,
    isPlaying,
    currentEventIndex,
    totalEvents: events.length,
    speed,
    progress,
    play,
    pause,
    reset,
    seek,
    setSpeed,
    stepForward,
    stepBackward,
  };
}
