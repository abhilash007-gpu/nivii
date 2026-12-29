import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { todayDateKey } from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';

describe('Nivii App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    usePlannerStore.getState().resetDemoWorkspace();
  });

  it('renders 3-panel workspace matching Desktop layout, switches views, toggles dark mode, and opens task modal', () => {
    render(<App />);

    expect(screen.getByTestId('nivii-workspace')).toBeInTheDocument();
    expect(screen.getByTestId('left-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('sidebar-list-switcher')).toBeInTheDocument();
    expect(screen.getByTestId('kanban-board')).toBeInTheDocument();
    expect(screen.getByTestId('timebox-sidebar')).toBeInTheDocument();

    // Switch to Calendar mode
    fireEvent.click(screen.getByTestId('mode-tab-calendar'));
    expect(screen.getByTestId('calendar-view')).toBeInTheDocument();

    // Back to Tasks mode and click Focus link on Today column
    fireEvent.click(screen.getByTestId('mode-tab-kanban'));
    fireEvent.click(screen.getByRole('button', { name: 'Focus' }));
    expect(screen.getByTestId('today-focus-view')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Zen Focus Mode'));
    expect(screen.getByTestId('focus-mode-overlay')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Exit Focus'));
    expect(screen.queryByTestId('focus-mode-overlay')).not.toBeInTheDocument();

    // Back to Kanban & toggle Dark Theme via Workspace menu
    fireEvent.click(screen.getByTestId('mode-tab-kanban'));
    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Dark theme'));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    // Open a task card modal and inspect + close
    fireEvent.click(screen.getAllByText('Finalize Q2 product roadmap & priorities')[0]);
    expect(screen.getByTestId('task-detail-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Close modal'));
    expect(screen.queryByTestId('task-detail-modal')).not.toBeInTheDocument();
  });

  it('creates tasks inline and via Quick Capture NLP', () => {
    render(<App />);
    const today = todayDateKey();

    fireEvent.click(screen.getByTestId(`add-task-trigger-${today}`));
    const input = screen.getByPlaceholderText('Task name (#label, =30m)...');
    fireEvent.change(input, { target: { value: 'Call architect #Work =45m' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByText('Call architect')).toBeInTheDocument();

    // Open Quick Capture via AP menu & submit parsed task
    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Quick Capture'));
    const qcInput = screen.getByPlaceholderText(/Add a task\.\.\. Try/i);
    fireEvent.change(qcInput, { target: { value: 'Prepare board deck today =1h' } });
    fireEvent.keyDown(qcInput, { key: 'Enter' });
    expect(screen.getByText('Prepare board deck')).toBeInTheDocument();
  });

  it('opens Planning, Shutdown, Analytics, Search, Settings, and List Switcher cleanly', () => {
    render(<App />);

    // List switcher toggles Brain Dump <-> Backlog
    fireEvent.click(screen.getByTestId('sidebar-list-switcher'));
    fireEvent.click(screen.getByText('Backlog'));
    expect(screen.getByText('Audit keyboard accessibility across modals')).toBeInTheDocument();

    // Planning / Shutdown / Analytics / Settings via AP menu
    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Daily Planning'));
    expect(screen.getByTestId('daily-planning-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Daily Shutdown'));
    expect(screen.getByTestId('daily-shutdown-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Analytics'));
    expect(screen.getByTestId('analytics-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Search Tasks (Ctrl+K)'));
    expect(screen.getByTestId('search-modal')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Workspace menu'));
    fireEvent.click(screen.getByText('Settings'));
    expect(screen.getByTestId('settings-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Close settings'));
  });

  it('renders standalone Floating Timer and Quick Capture routes cleanly', () => {
    window.location.hash = '#/floating-timer';
    const { unmount } = render(<App />);
    expect(screen.getByText('No active timer')).toBeInTheDocument();
    unmount();

    window.location.hash = '#/quick-capture';
    const qcRender = render(<App />);
    expect(screen.getByTestId('quick-capture-panel')).toBeInTheDocument();
    qcRender.unmount();

    // Responsive mobile phone viewport mode renders single-day column + mobile bottom bar + persists to localStorage
    const origMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    try {
      window.location.hash = '';
      render(<App />);
      expect(screen.getByTestId('mobile-browser-nav')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Braindump' }));
      expect(screen.getByTestId('left-sidebar')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Timebox' }));
      expect(screen.getByTestId('timebox-sidebar')).toBeInTheDocument();
      expect(window.localStorage.getItem('nivii_planner_state_v1')).not.toBeNull();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });
});
