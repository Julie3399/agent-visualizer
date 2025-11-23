/**
 * ChatPanel component - Interactive chat interface for asking questions about workflow logs
 */
import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { sendChatMessage, clearChatHistory, ApiError } from '../services/api';
import type { ChatMessage } from '../types/chat';

interface ChatPanelProps {
  logFileName: string;
}

export function ChatPanel({ logFileName }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clear messages when log file changes
  useEffect(() => {
    setMessages([]);
    setInputValue('');
  }, [logFileName]);

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await sendChatMessage(logFileName, userMessage.content);

      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.response,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content:
          error instanceof ApiError
            ? error.message
            : 'Failed to get response. Please try again.',
        timestamp: Date.now(),
        error: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      // Refocus input after sending
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = async () => {
    if (window.confirm('Clear chat history for this log file?')) {
      try {
        await clearChatHistory(logFileName);
        setMessages([]);
      } catch (error) {
        console.error('Failed to clear chat:', error);
        alert('Failed to clear chat history');
      }
    }
  };

  return (
    <div className="chat-panel">
      <div className="flex items-center justify-between" style={{ flexShrink: 0, marginBottom: '0.75rem' }}>
        <h3 className="panel-title" style={{ marginBottom: 0, paddingBottom: '0.75rem', borderBottom: '1px solid var(--bg-tertiary)' }}>Chat</h3>
        {messages.length > 0 && (
          <button
            onClick={handleClearChat}
            className="text-text-tertiary hover:text-accent-magenta transition-colors"
            title="Clear chat history"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-8 px-4">
            {/* Icon */}
            <div
              className="p-4 rounded-full mb-4"
              style={{
                background: 'var(--accent-cyan)20',
                border: '2px solid var(--accent-cyan)40',
              }}
            >
              <Sparkles size={32} style={{ color: 'var(--accent-cyan)' }} />
            </div>

            {/* Title */}
            <h3
              className="text-lg font-semibold mb-2"
              style={{ color: 'var(--accent-cyan)' }}
            >
              Ask me anything
            </h3>

            {/* Description */}
            <p className="text-sm text-center" style={{ color: 'var(--text-tertiary)' }}>
              I can help analyze agents, tasks, and performance
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${
                  msg.role === 'user' ? 'user-message' : 'ai-message'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="message-avatar">AI</div>
                )}
                <div
                  className="message-bubble"
                  style={
                    msg.error
                      ? {
                          borderColor: 'var(--accent-magenta)',
                          background: 'rgba(255, 0, 110, 0.1)',
                        }
                      : {}
                  }
                >
                  {msg.role === 'assistant' ? (
                    <ReactMarkdown
                      components={{
                        // Style markdown elements
                        p: ({ children }) => <p style={{ marginBottom: '0.5rem' }}>{children}</p>,
                        ul: ({ children }) => <ul style={{ marginLeft: '1.5rem', marginBottom: '0.5rem' }}>{children}</ul>,
                        ol: ({ children }) => <ol style={{ marginLeft: '1.5rem', marginBottom: '0.5rem' }}>{children}</ol>,
                        li: ({ children }) => <li style={{ marginBottom: '0.25rem' }}>{children}</li>,
                        code: ({ children }) => (
                          <code
                            style={{
                              background: 'var(--bg-tertiary)',
                              padding: '0.125rem 0.25rem',
                              borderRadius: '3px',
                              fontFamily: 'monospace',
                              fontSize: '0.85em',
                            }}
                          >
                            {children}
                          </code>
                        ),
                        pre: ({ children }) => (
                          <pre
                            style={{
                              background: 'var(--bg-tertiary)',
                              padding: '0.75rem',
                              borderRadius: '6px',
                              overflow: 'auto',
                              marginBottom: '0.5rem',
                            }}
                          >
                            {children}
                          </pre>
                        ),
                        strong: ({ children }) => <strong style={{ color: 'var(--accent-mint)' }}>{children}</strong>,
                        em: ({ children }) => <em style={{ color: 'var(--accent-cyan)' }}>{children}</em>,
                        h1: ({ children }) => <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>{children}</h1>,
                        h2: ({ children }) => <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>{children}</h2>,
                        h3: ({ children }) => <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--accent-cyan)' }}>{children}</h3>,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  ) : (
                    msg.content
                  )}
                </div>
                {msg.role === 'user' && (
                  <div className="message-avatar">You</div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="message ai-message">
                <div className="message-avatar">AI</div>
                <div className="message-bubble flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="chat-input-container">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            className="chat-input flex-1"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-2 rounded-lg transition-all disabled:cursor-not-allowed"
            style={{
              background:
                inputValue.trim() && !isLoading
                  ? 'var(--accent-cyan)'
                  : 'var(--bg-tertiary)',
              color:
                inputValue.trim() && !isLoading
                  ? 'var(--bg-primary)'
                  : 'var(--text-tertiary)',
              cursor: inputValue.trim() && !isLoading ? 'pointer' : 'not-allowed',
            }}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
