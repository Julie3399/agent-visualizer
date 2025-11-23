/**
 * Type definitions for chat functionality
 */

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  error?: boolean;
}

export interface ChatResponse {
  response: string;
  message_id: string;
}

export interface ChatRequest {
  filename: string;
  message: string;
}
