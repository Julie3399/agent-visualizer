/**
 * API client for log analysis backend
 */
import type { AnalysisResponse, AnalysisError } from '../types/analysis';
import type { ChatResponse } from '../types/chat';

const API_BASE_URL = 'http://localhost:5001';

export class ApiError extends Error {
  statusCode?: number;
  details?: unknown;

  constructor(
    message: string,
    statusCode?: number,
    details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

/**
 * Analyze a log file using the backend LLM service
 * @param filename - Name of the log file (e.g., "multiple_single_agents_logs.json")
 * @param forceRefresh - Bypass cache and re-analyze
 * @returns Analysis results
 * @throws ApiError if request fails
 */
export async function analyzeLog(
  filename: string,
  forceRefresh = false
): Promise<AnalysisResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analyze-logs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filename,
        force_refresh: forceRefresh,
      }),
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as AnalysisError;
      throw new ApiError(
        errorData.error || `HTTP error ${response.status}`,
        response.status,
        errorData
      );
    }

    const data = (await response.json()) as AnalysisResponse;
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or other errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError(
        'Cannot connect to analysis server. Make sure the backend is running on port 5001.',
        0,
        error
      );
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error',
      undefined,
      error
    );
  }
}

/**
 * Check if the backend API is healthy
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Clear the backend analysis cache
 */
export async function clearCache(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/cache/clear`, {
    method: 'POST',
  });

  if (!response.ok) {
    throw new ApiError('Failed to clear cache', response.status);
  }
}

/**
 * Send a chat message about a log file
 * @param filename - Name of the log file
 * @param message - User's question/message
 * @returns AI response
 * @throws ApiError if request fails
 */
export async function sendChatMessage(
  filename: string,
  message: string
): Promise<ChatResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filename,
        message,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        errorData.error || `HTTP error ${response.status}`,
        response.status,
        errorData
      );
    }

    return (await response.json()) as ChatResponse;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Network or other errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError(
        'Cannot connect to chat server. Make sure the backend is running on port 5001.',
        0,
        error
      );
    }

    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error',
      undefined,
      error
    );
  }
}

/**
 * Clear chat history for a log file
 * @param filename - Name of the log file
 * @throws ApiError if request fails
 */
export async function clearChatHistory(filename: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat/clear`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ filename }),
  });

  if (!response.ok) {
    throw new ApiError('Failed to clear chat history', response.status);
  }
}
