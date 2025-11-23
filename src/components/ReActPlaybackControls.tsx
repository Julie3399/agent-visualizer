import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';

interface ReActPlaybackControlsProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
}

export function ReActPlaybackControls({
  currentStep,
  totalSteps,
  onStepChange,
}: ReActPlaybackControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000); // milliseconds per step

  const speedOptions = [
    { label: '4x', value: 250 },
    { label: '2x', value: 500 },
    { label: '1x', value: 1000 },
    { label: '0.5x', value: 2000 },
    { label: '0.25x', value: 4000 },
  ];

  // Auto-play logic
  useEffect(() => {
    if (!isPlaying) return;

    if (currentStep >= totalSteps) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      onStepChange(currentStep + 1);
    }, speed);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, totalSteps, speed, onStepChange]);

  const handlePlay = () => {
    if (currentStep >= totalSteps) {
      onStepChange(0);
    }
    setIsPlaying(true);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleReset = () => {
    setIsPlaying(false);
    onStepChange(0);
  };

  const handleStepForward = () => {
    if (currentStep < totalSteps) {
      onStepChange(currentStep + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentStep > 0) {
      onStepChange(currentStep - 1);
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsPlaying(false);
    onStepChange(parseInt(e.target.value, 10));
  };

  const progress = totalSteps > 0 ? (currentStep / totalSteps) * 100 : 0;

  return (
    <div
      className="px-6 py-4 border-b flex items-center gap-4"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: 'var(--bg-tertiary)',
      }}
    >
      {/* Playback buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleReset}
          className="p-2 rounded hover:bg-opacity-20 hover:bg-cyan-500 transition-colors"
          style={{ color: 'var(--accent-cyan)' }}
          title="Reset"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={handleStepBackward}
          className="p-2 rounded hover:bg-opacity-20 hover:bg-cyan-500 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          title="Step Backward"
          disabled={currentStep === 0}
        >
          <SkipBack size={20} />
        </button>

        <button
          onClick={isPlaying ? handlePause : handlePlay}
          className="p-3 rounded-lg transition-colors"
          style={{
            background: 'var(--accent-cyan)',
            color: 'var(--bg-primary)',
          }}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>

        <button
          onClick={handleStepForward}
          className="p-2 rounded hover:bg-opacity-20 hover:bg-cyan-500 transition-colors"
          style={{ color: 'var(--text-secondary)' }}
          title="Step Forward"
          disabled={currentStep >= totalSteps}
        >
          <SkipForward size={20} />
        </button>
      </div>

      {/* Progress bar and step indicator */}
      <div className="flex-1 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-mono px-3 py-1 rounded"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--accent-cyan)',
              border: '1px solid var(--accent-cyan)'
            }}
          >
            Step {currentStep} / {totalSteps}
          </span>
          {isPlaying && (
            <span
              className="text-xs animate-pulse"
              style={{ color: 'var(--accent-cyan)' }}
            >
              ▶ Playing...
            </span>
          )}
        </div>

        {/* Progress bar slider */}
        <div className="flex-1 flex items-center gap-2">
          <input
            type="range"
            min="0"
            max={totalSteps}
            value={currentStep}
            onChange={handleSliderChange}
            className="flex-1 h-2"
            style={{
              background: `linear-gradient(to right, var(--accent-cyan) 0%, var(--accent-cyan) ${progress}%, var(--bg-tertiary) ${progress}%, var(--bg-tertiary) 100%)`,
            }}
          />
          <span
            className="text-xs font-mono"
            style={{ color: 'var(--text-tertiary)', minWidth: '40px' }}
          >
            {Math.round(progress)}%
          </span>
        </div>
      </div>

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
          Speed:
        </span>
        <select
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="px-3 py-1 rounded text-sm border"
          style={{
            background: 'var(--bg-tertiary)',
            borderColor: 'var(--accent-cyan)',
            color: 'var(--text-primary)',
          }}
        >
          {speedOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
