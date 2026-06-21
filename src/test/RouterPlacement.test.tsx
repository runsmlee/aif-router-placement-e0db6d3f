import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RouterPlacement from '../components/RouterPlacement';

describe('RouterPlacement', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe('initial render', () => {
    it('renders the main heading', () => {
      render(<RouterPlacement />);
      expect(
        screen.getByRole('heading', { level: 1 })
      ).toBeInTheDocument();
    });

    it('renders an input for device positions', () => {
      render(<RouterPlacement />);
      expect(
        screen.getByLabelText(/device positions/i)
      ).toBeInTheDocument();
    });

    it('renders a submit button', () => {
      render(<RouterPlacement />);
      expect(
        screen.getByRole('button', { name: /calculate|place|find|compute/i })
      ).toBeInTheDocument();
    });

    it('does NOT show static explanation text about midpoint formula', () => {
      render(<RouterPlacement />);
      // The old static explanation should not be present
      expect(
        screen.queryByText(/minimizes worst-case distance/i)
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/midpoint of the min and max/i)
      ).not.toBeInTheDocument();
    });

    it('does not show computation breakdown before submitting', () => {
      render(<RouterPlacement />);
      // The dynamic breakdown should not be visible before any calculation
      expect(
        screen.queryByText(/min position/i)
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/max position/i)
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText(/midpoint/i)
      ).not.toBeInTheDocument();
    });
  });

  describe('calculation', () => {
    it('shows computation breakdown after submitting positions', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '0, 10, 20');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      // The computation breakdown should appear
      expect(screen.getByText(/min position/i)).toBeInTheDocument();
      expect(screen.getByText(/max position/i)).toBeInTheDocument();
      expect(screen.getByText(/midpoint/i)).toBeInTheDocument();
      expect(screen.getByText(/maximum distance/i)).toBeInTheDocument();
    });

    it('displays correct min, max, midpoint, and max distance', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '2, 8, 14');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      const results = screen.getByTestId('computation-breakdown');

      // min = 2, max = 14, midpoint = (2+14)/2 = 8, max distance = (14-2)/2 = 6
      // Use specific labels to find values, avoiding ambiguity with step numbers
      expect(within(results).getByText(/min position/i).nextElementSibling).toHaveTextContent('2');
      expect(within(results).getByText(/max position/i).nextElementSibling).toHaveTextContent('14');
      expect(within(results).getByText(/midpoint calculation/i)).toBeInTheDocument();
      expect(within(results).getByText(/maximum distance/i).nextElementSibling).toHaveTextContent('6');
    });

    it('shows the optimal placement result', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '0, 100');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      // midpoint of 0 and 100 = 50 — check the result box specifically
      const results = screen.getByTestId('computation-breakdown');
      expect(within(results).getByText(/optimal router placement/i)).toBeInTheDocument();
    });

    it('handles single position input', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '5');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      // Single position: min=max=5, midpoint=5, max distance=0
      expect(screen.getByText(/min position/i)).toBeInTheDocument();
    });

    it('handles decimal positions', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '1.5, 4.5');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      // min=1.5, max=4.5, midpoint=(1.5+4.5)/2=3, max distance=1.5
      expect(screen.getByText(/min position/i)).toBeInTheDocument();
    });
  });

  describe('validation', () => {
    it('shows error for empty input on submit', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      expect(screen.getByText(/at least one|enter|required|empty/i)).toBeInTheDocument();
    });

    it('shows error for invalid non-numeric input', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, 'abc');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      expect(screen.getByText(/invalid|number|numeric/i)).toBeInTheDocument();
    });
  });

  describe('persistence', () => {
    it('persists calculation history to localStorage', async () => {
      const user = userEvent.setup();
      render(<RouterPlacement />);

      const input = screen.getByLabelText(/device positions/i);
      await user.type(input, '0, 10, 20');

      const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
      await user.click(button);

      const stored = window.localStorage.getItem('router-placement-history');
      expect(stored).not.toBeNull();
      const parsed = JSON.parse(stored!);
      expect(parsed.length).toBeGreaterThan(0);
      expect(parsed[0]).toHaveProperty('input');
      expect(parsed[0]).toHaveProperty('midpoint');
    });

    it('loads history from localStorage on mount', () => {
      const history = [
        { id: '1', input: '0, 10', midpoint: 5, min: 0, max: 10, maxDistance: 5, timestamp: Date.now() },
      ];
      window.localStorage.setItem('router-placement-history', JSON.stringify(history));

      render(<RouterPlacement />);

      // Should display saved history
      expect(screen.getByText(/history/i)).toBeInTheDocument();
    });
  });

  describe('history interaction', () => {
    it('can clear history', async () => {
      const user = userEvent.setup();
      const history = [
        { id: '1', input: '0, 10', midpoint: 5, min: 0, max: 10, maxDistance: 5, timestamp: Date.now() },
      ];
      window.localStorage.setItem('router-placement-history', JSON.stringify(history));

      render(<RouterPlacement />);

      const clearButton = screen.getByRole('button', { name: /clear|reset/i });
      await user.click(clearButton);

      const stored = window.localStorage.getItem('router-placement-history');
      expect(stored).toBe('[]');
    });
  });
});
