/**
 * CommonQuestions component - Displays LLM-powered analysis of agent logs
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, TrendingUp, BarChart3, BookmarkPlus } from 'lucide-react';
import { analyzeLog, ApiError } from '../services/api';
import type { AnalysisResponse } from '../types/analysis';

interface CommonQuestionsProps {
  logFileName: string;
}

type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export function CommonQuestions({ logFileName }: CommonQuestionsProps) {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);

  const fetchAnalysis = async (forceRefresh = false) => {
    setLoadingState('loading');
    setError(null);

    try {
      const result = await analyzeLog(logFileName, forceRefresh);
      setAnalysis(result);
      setLoadingState('success');
    } catch (err) {
      console.error('Failed to analyze log:', err);
      const errorMessage =
        err instanceof ApiError
          ? err.message
          : 'Failed to analyze log. Please try again.';
      setError(errorMessage);
      setLoadingState('error');
    }
  };

  // Auto-fetch when log file changes
  useEffect(() => {
    if (logFileName) {
      fetchAnalysis();
    }
  }, [logFileName]);

  const handleRefresh = () => {
    fetchAnalysis(true);
  };

  const handleSaveSuggestions = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Loading skeleton
  if (loadingState === 'loading') {
    return (
      <div className="set-by-user-panel">
        <div className="flex items-center justify-between" style={{ flexShrink: 0, marginBottom: '0.75rem' }}>
          <h3 className="panel-title" style={{ marginBottom: 0, paddingBottom: '0.75rem', borderBottom: '1px solid var(--bg-tertiary)' }}>AI Analysis</h3>
          <Loader2 className="w-4 h-4 animate-spin text-accent-cyan" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="question-box animate-pulse">
              <div className="h-6 bg-bg-tertiary rounded mb-2"></div>
              <div className="h-4 bg-bg-tertiary rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (loadingState === 'error') {
    return (
      <div className="set-by-user-panel">
        <h3 className="panel-title" style={{ marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--bg-tertiary)', flexShrink: 0 }}>AI Analysis</h3>
        <div className="question-box border-accent-magenta">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-accent-magenta flex-shrink-0 mt-1" />
            <div className="flex-1">
              <p className="text-accent-magenta font-semibold mb-2">Analysis Failed</p>
              <p className="text-sm text-text-secondary mb-4">{error}</p>
              <button
                onClick={handleRefresh}
                className="add-button flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Analysis
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Success state
  if (!analysis) {
    return null;
  }

  return (
    <div className="set-by-user-panel">
      <div className="flex items-center justify-between" style={{ flexShrink: 0, marginBottom: '0.75rem' }}>
        <h3 className="panel-title" style={{ marginBottom: 0, paddingBottom: '0.75rem', borderBottom: '1px solid var(--bg-tertiary)' }}>AI Analysis</h3>
        <button
          onClick={handleRefresh}
          className="text-accent-cyan hover:text-accent-mint transition-colors"
          title={analysis.cached ? 'Cached result - click to refresh' : 'Refresh analysis'}
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          {/* Statistics Panel */}
          <motion.div
            className="question-box"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="box-header">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-accent-gold" />
                <span>Workflow Statistics</span>
              </div>
            </div>
            <div className="box-content">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-text-tertiary">Total Tasks</p>
                  <p className="text-xl font-bold text-accent-cyan">
                    {analysis.statistics.total_tasks}
                  </p>
                </div>
                <div>
                  <p className="text-text-tertiary">Success Rate</p>
                  <p className="text-xl font-bold text-accent-mint">
                    {analysis.statistics.completion_rate}%
                  </p>
                </div>
                <div>
                  <p className="text-text-tertiary">Completed</p>
                  <p className="text-lg text-accent-mint">
                    {analysis.statistics.completed_tasks}
                  </p>
                </div>
                <div>
                  <p className="text-text-tertiary">Failed</p>
                  <p className="text-lg text-accent-magenta">
                    {analysis.statistics.failed_tasks}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Failure Analysis */}
          {analysis.failures.length > 0 && (
            <motion.div
              className="question-box"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="box-header">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-accent-magenta" />
                  <span>Failure Analysis</span>
                </div>
              </div>
              <div className="box-content space-y-4">
                {analysis.failures.map((failure, index) => (
                  <div key={index} className="border-l-2 border-accent-magenta pl-3">
                    <p className="question-text text-accent-magenta mb-2">
                      {failure.question}
                    </p>
                    <p className="text-sm text-text-secondary mb-2">{failure.answer}</p>
                    {failure.task_ids.length > 0 && (
                      <p className="text-xs text-text-tertiary">
                        Tasks: {failure.task_ids.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Improvements */}
          {analysis.improvements.length > 0 && (
            <motion.div
              className="improvement-box"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="box-header">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent-mint" />
                    <span>Improvement Suggestions</span>
                  </div>
                  <button
                    onClick={handleSaveSuggestions}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-accent-mint/10 text-accent-mint hover:bg-accent-mint/20 rounded-md transition-all duration-200 border border-accent-mint/30 hover:border-accent-mint/50"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save to suggestion list
                  </button>
                </div>
              </div>
              <div className="box-content">
                <ul className="improvement-list space-y-3">
                  {analysis.improvements.map((improvement, index) => (
                    <li key={index} className="border-l-2 border-accent-mint pl-3">
                      <div className="flex items-start gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            improvement.priority === 'high'
                              ? 'bg-accent-magenta/20 text-accent-magenta'
                              : improvement.priority === 'medium'
                              ? 'bg-accent-gold/20 text-accent-gold'
                              : 'bg-accent-cyan/20 text-accent-cyan'
                          }`}
                        >
                          {improvement.priority.toUpperCase()}
                        </span>
                        <div className="flex-1">
                          <p className="font-semibold text-accent-mint">
                            {improvement.title}
                          </p>
                          <p className="text-sm text-text-secondary mt-1">
                            {improvement.description}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* No failures - success message */}
          {analysis.statistics.failed_tasks === 0 && (
            <motion.div
              className="question-box border-accent-mint"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-3 text-accent-mint">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <p className="font-semibold">All Tasks Completed Successfully!</p>
                  <p className="text-sm text-text-secondary mt-1">
                    No failures detected in this workflow.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Cache indicator */}
          {analysis.cached && (
            <p className="text-xs text-text-tertiary text-center">
              Cached result - click refresh for latest analysis
            </p>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-8 right-8 bg-accent-mint text-bg-primary px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 z-50 border border-accent-mint/30"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-semibold">Added to suggestion list</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
