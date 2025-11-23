// Agent Workflow event types for multi-agent system visualization

export type AgentWorkflowEventType =
  | 'worker_created'
  | 'task_created'
  | 'task_decomposed'
  | 'task_assigned'
  | 'task_started'
  | 'task_completed'
  | 'task_failed';

export interface BaseAgentWorkflowEvent {
  timestamp: string;
  workforce_id: string;
  event_type: AgentWorkflowEventType;
  metadata?: Record<string, any>;
}

export interface WorkerCreatedEvent extends BaseAgentWorkflowEvent {
  event_type: 'worker_created';
  worker_id: string;
  worker_type: string;
  role: string;
}

export interface TaskCreatedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_created';
  task_id: string;
  description: string;
  parent_task_id: string | null;
  task_type: string | null;
}

export interface TaskDecomposedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_decomposed';
  parent_task_id: string;
  subtask_ids: string[];
}

export interface TaskAssignedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_assigned';
  task_id: string;
  worker_id: string;
  queue_time_seconds: number | null;
  dependencies: string[];
}

export interface TaskStartedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_started';
  task_id: string;
  worker_id: string;
}

export interface TaskCompletedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_completed';
  task_id: string;
  worker_id: string;
  result_summary?: string;
  processing_time_seconds?: number;
  token_usage?: {
    total_tokens: number;
  };
}

export interface TaskFailedEvent extends BaseAgentWorkflowEvent {
  event_type: 'task_failed';
  task_id: string;
  worker_id: string;
  error: string;
}

export type AgentWorkflowEvent =
  | WorkerCreatedEvent
  | TaskCreatedEvent
  | TaskDecomposedEvent
  | TaskAssignedEvent
  | TaskStartedEvent
  | TaskCompletedEvent
  | TaskFailedEvent;
