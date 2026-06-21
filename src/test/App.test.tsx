import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the RouterPlacement component', () => {
    render(<App />);
    // The main interactive element - device position input
    expect(screen.getByLabelText(/device positions/i)).toBeInTheDocument();
  });

  it('fires analytics page_view on mount', () => {
    const trackSpy = vi.fn();
    Object.defineProperty(window, 'aif', {
      value: { track: trackSpy },
      writable: true,
      configurable: true,
    });

    render(<App />);

    expect(trackSpy).toHaveBeenCalledWith('page_view', expect.any(Object));
  });

  it('fires analytics calculate event when user submits', async () => {
    const { default: userEvent } = await import('@testing-library/user-event');
    const trackSpy = vi.fn();
    Object.defineProperty(window, 'aif', {
      value: { track: trackSpy },
      writable: true,
      configurable: true,
    });

    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText(/device positions/i);
    await user.type(input, '0, 10, 20');

    const button = screen.getByRole('button', { name: /calculate|place|find|compute/i });
    await user.click(button);

    expect(trackSpy).toHaveBeenCalledWith('calculate', expect.any(Object));
  });
});
