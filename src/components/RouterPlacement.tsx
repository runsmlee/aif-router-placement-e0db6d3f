import { useState, useCallback, type FormEvent } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  parsePositions,
  calculateOptimalPlacement,
  formatNumber,
  type PlacementResult,
} from '../utils/placement';

interface HistoryEntry {
  id: string;
  input: string;
  midpoint: number;
  min: number;
  max: number;
  maxDistance: number;
  timestamp: number;
}

const HISTORY_KEY = 'router-placement-history';

export default function RouterPlacement() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useLocalStorage<HistoryEntry[]>(HISTORY_KEY, []);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      setError(null);

      try {
        const positions = parsePositions(input);
        const placement = calculateOptimalPlacement(positions);
        setResult(placement);

        const entry: HistoryEntry = {
          id: crypto.randomUUID(),
          input,
          midpoint: placement.midpoint,
          min: placement.min,
          max: placement.max,
          maxDistance: placement.maxDistance,
          timestamp: Date.now(),
        };
        setHistory((prev) => [entry, ...prev].slice(0, 10));

        // Track calculation event
        window.aif?.track('calculate', {
          device_count: positions.length,
          midpoint: placement.midpoint,
          max_distance: placement.maxDistance,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An error occurred.';
        setError(message);
        setResult(null);
      }
    },
    [input, setHistory]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
        Optimal Router Placement
      </h1>
      <p className="text-gray-600 mb-8">
        Find the position that minimizes signal distance to all your devices.
      </p>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="positions"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Device Positions (comma-separated)
          </label>
          <input
            id="positions"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. 0, 5, 10, 15, 20"
            aria-label="Device positions"
            aria-invalid={!!error}
            aria-describedby={error ? 'error-message' : undefined}
            className="w-full px-4 py-3 text-base border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-colors"
          />
        </div>

        {error && (
          <p
            id="error-message"
            role="alert"
            className="text-sm text-brand-600 px-1"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full sm:w-auto px-6 py-3 bg-brand-500 text-white font-medium rounded-lg hover:bg-brand-600 focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 transition-colors"
        >
          Calculate
        </button>
      </form>

      {/* Dynamic computation breakdown — only shown after calculation */}
      {result && (
        <section
          data-testid="computation-breakdown"
          className="mt-8 p-6 bg-gray-50 rounded-xl border border-gray-200"
          aria-label="Computation breakdown"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Step-by-Step Calculation
          </h2>

          <ol className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-sm font-semibold flex items-center justify-center">
                1
              </span>
              <div>
                <span className="text-sm text-gray-500">Min position: </span>
                <span className="font-mono font-semibold text-gray-900">
                  {formatNumber(result.min)}
                </span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-sm font-semibold flex items-center justify-center">
                2
              </span>
              <div>
                <span className="text-sm text-gray-500">Max position: </span>
                <span className="font-mono font-semibold text-gray-900">
                  {formatNumber(result.max)}
                </span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-sm font-semibold flex items-center justify-center">
                3
              </span>
              <div>
                <span className="text-sm text-gray-500">
                  Midpoint calculation:{' '}
                </span>
                <span className="font-mono text-gray-900">
                  ({formatNumber(result.min)} + {formatNumber(result.max)}) / 2 ={' '}
                  <span className="font-bold text-brand-600">
                    {formatNumber(result.midpoint)}
                  </span>
                </span>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-600 text-sm font-semibold flex items-center justify-center">
                4
              </span>
              <div>
                <span className="text-sm text-gray-500">Maximum distance: </span>
                <span className="font-mono font-semibold text-gray-900">
                  {formatNumber(result.maxDistance)}
                </span>
              </div>
            </li>
          </ol>

          <div className="mt-6 p-4 bg-white rounded-lg border-2 border-brand-500">
            <p className="text-sm text-gray-600">
              Optimal router placement
            </p>
            <p className="text-3xl font-bold font-mono text-brand-600 mt-1">
              {formatNumber(result.midpoint)}
            </p>
          </div>

          {/* Visual representation */}
          <div className="mt-6">
            <div className="relative h-16 bg-gray-200 rounded-full overflow-hidden">
              {/* Device markers */}
              {result.positions.map((pos, i) => {
                const range = result.max - result.min || 1;
                const leftPct = ((pos - result.min) / range) * 100;
                return (
                  <div
                    key={i}
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-gray-700"
                    style={{ left: `${leftPct}%` }}
                    title={`Device at ${formatNumber(pos)}`}
                  />
                );
              })}
              {/* Router marker */}
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-brand-500 ring-2 ring-white shadow"
                style={{ left: '50%' }}
                title={`Router at ${formatNumber(result.midpoint)}`}
              />
            </div>
            <div className="flex justify-between mt-1 text-xs text-gray-500">
              <span>{formatNumber(result.min)}</span>
              <span className="text-brand-600 font-medium">
                Router: {formatNumber(result.midpoint)}
              </span>
              <span>{formatNumber(result.max)}</span>
            </div>
          </div>
        </section>
      )}

      {/* History */}
      {history.length > 0 && (
        <section className="mt-8" aria-label="Calculation history">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900">History</h2>
            <button
              onClick={handleClearHistory}
              className="text-sm text-gray-500 hover:text-brand-600 transition-colors"
            >
              Clear
            </button>
          </div>
          <ul className="space-y-2">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono text-gray-900 truncate">
                    {entry.input}
                  </p>
                  <p className="text-xs text-gray-500">
                    Optimal: {formatNumber(entry.midpoint)} · Max dist:{' '}
                    {formatNumber(entry.maxDistance)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
