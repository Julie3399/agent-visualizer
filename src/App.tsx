import { useState, useMemo } from 'react';
import { AgentFlowCanvas } from './components/AgentFlowCanvas';
import { SimpleTest } from './SimpleTest';
import { isReActLog } from './utils/transformReActLogs';
import type { AgentWorkflowEvent, ReActLog } from './types';

// Import all log files
import multipleSingleAgentsLogs from './data/multiple_single_agents_logs.json';
import investmentAnalysisLogs from './data/investment_analysis_workflow_logs.json';
import techCompanyAnalysisLogs from './data/tech_company_analysis_logs.json';
import techCompanyAnalysisV2Logs from './data/tech_company_analysis_v2_logs.json';
import appleAnalysisReactLogs from './data/apple_analysis_react_logs.json';

// Set to true to test if React is rendering at all
const DEBUG_MODE = false;

// Map log names to data
const LOG_DATA = {
  'Multiple Single Agents': multipleSingleAgentsLogs,
  'Investment Analysis': investmentAnalysisLogs,
  'Tech Company Analysis': techCompanyAnalysisLogs,
  'Tech Company Analysis V2': techCompanyAnalysisV2Logs,
  'Apple Analysis (ReAct)': appleAnalysisReactLogs,
} as const;

// Map display names to actual filenames for API
const LOG_FILENAMES = {
  'Multiple Single Agents': 'multiple_single_agents_logs.json',
  'Investment Analysis': 'investment_analysis_workflow_logs.json',
  'Tech Company Analysis': 'tech_company_analysis_logs.json',
  'Tech Company Analysis V2': 'tech_company_analysis_v2_logs.json',
  'Apple Analysis (ReAct)': 'apple_analysis_react_logs.json',
} as const;

function App() {
  const [selectedLog, setSelectedLog] = useState<keyof typeof LOG_DATA>('Multiple Single Agents');

  // Get events for selected log
  const events = useMemo(() => {
    const data = LOG_DATA[selectedLog];

    // Check if it's ReAct log or Workforce log
    if (isReActLog(data)) {
      console.log('[App] Selected log:', selectedLog, 'ReAct format with', data.tool_calls.length, 'tool calls');
      return data as ReActLog;
    } else {
      const workflowEvents = data as AgentWorkflowEvent[];
      console.log('[App] Selected log:', selectedLog, 'Workforce format with', workflowEvents.length, 'events');
      return workflowEvents;
    }
  }, [selectedLog]);

  // Debug mode: show simple test component
  if (DEBUG_MODE) {
    console.log('[App] DEBUG_MODE is on, showing SimpleTest component');
    return <SimpleTest />;
  }
  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Log File Selector */}
      <div
        className="px-6 py-3 border-b flex items-center justify-between"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--bg-tertiary)',
        }}
      >
        <div className="flex items-center gap-4">
          <label
            htmlFor="log-selector"
            className="text-sm font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            Log File:
          </label>
          <select
            id="log-selector"
            value={selectedLog}
            onChange={(e) => setSelectedLog(e.target.value as keyof typeof LOG_DATA)}
            className="px-4 py-2 rounded-lg font-medium"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--accent-cyan)',
              border: `1px solid var(--accent-cyan)`,
              cursor: 'pointer',
            }}
          >
            {(Object.keys(LOG_DATA) as Array<keyof typeof LOG_DATA>).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <span className="text-xs font-mono" style={{ color: 'var(--text-tertiary)' }}>
            {isReActLog(events) ? `${events.tool_calls.length} steps` : `${(events as AgentWorkflowEvent[]).length} events`}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AgentFlowCanvas
          events={events}
          logFileName={LOG_FILENAMES[selectedLog]}
          key={selectedLog}
        />
      </div>
    </div>
  );
}

export default App;
