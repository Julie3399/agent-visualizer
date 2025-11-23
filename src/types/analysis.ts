/**
 * Type definitions for log analysis API responses
 */

export interface FailureAnalysis {
  question: string;
  answer: string;
  task_ids: string[];
}

export interface Improvement {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export interface Statistics {
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  total_workers: number;
  completion_rate: number; // Percentage (0-100)
}

export interface AnalysisResponse {
  failures: FailureAnalysis[];
  improvements: Improvement[];
  statistics: Statistics;
  cached?: boolean; // True if result was returned from cache
}

export interface AnalysisError {
  error: string;
}
