export interface PlacementResult {
  positions: number[];
  min: number;
  max: number;
  midpoint: number;
  maxDistance: number;
}

/**
 * Parse a comma-separated string of positions into an array of numbers.
 * Throws an error if the input is empty or contains non-numeric values.
 */
export function parsePositions(input: string): number[] {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Please enter at least one device position.');
  }

  const parts = trimmed.split(/[,\s]+/).filter((s) => s.length > 0);
  const numbers: number[] = [];

  for (const part of parts) {
    const num = Number(part);
    if (Number.isNaN(num)) {
      throw new Error(`"${part}" is not a valid number. Please enter numeric positions only.`);
    }
    numbers.push(num);
  }

  if (numbers.length === 0) {
    throw new Error('Please enter at least one device position.');
  }

  return numbers;
}

/**
 * Calculate the optimal router placement.
 * The midpoint of the min and max device positions minimizes worst-case distance.
 */
export function calculateOptimalPlacement(positions: number[]): PlacementResult {
  if (positions.length === 0) {
    throw new Error('No positions provided.');
  }

  const min = Math.min(...positions);
  const max = Math.max(...positions);
  const midpoint = (min + max) / 2;
  const maxDistance = (max - min) / 2;

  return {
    positions: [...positions].sort((a, b) => a - b),
    min,
    max,
    midpoint,
    maxDistance,
  };
}

/**
 * Format a number for display, removing trailing zeros where possible.
 */
export function formatNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
}
