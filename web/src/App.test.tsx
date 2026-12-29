import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { DOWNLOAD_TARGETS, detectPreferredPlatform } from './data/siteConfig';

describe('Nivii Marketing & Download Website', () => {
  it('renders hero, interactive planner demo, and all download links cleanly', () => {
    render(<App />);
    expect(screen.getByText(/A daily planner for/i)).toBeInTheDocument();
    expect(screen.getByText(/Nivii — Interactive Live Preview/i)).toBeInTheDocument();

    const winLink = screen.getByRole('link', { name: /Download for Windows/i });
    const apkLink = screen.getByRole('link', { name: /Download Android APK/i });
    expect(winLink).toHaveAttribute('href', DOWNLOAD_TARGETS.windows.directUrl);
    expect(winLink).toHaveAttribute('download', DOWNLOAD_TARGETS.windows.fileName);
    expect(apkLink).toHaveAttribute('href', DOWNLOAD_TARGETS.android.directUrl);
    expect(apkLink).toHaveAttribute('download', DOWNLOAD_TARGETS.android.fileName);
  });

  it('triggers immediate download toast banner when Download Nivii is clicked', () => {
    render(<App />);
    const anchorClickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const primaryDownloadBtns = screen.getAllByRole('button', { name: /Download Nivii/i });
    fireEvent.click(primaryDownloadBtns[0]);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent(DOWNLOAD_TARGETS.windows.fileName);
    anchorClickSpy.mockRestore();
  });

  it('detects Android user agents and lets users add tasks interactively in the preview', () => {
    expect(detectPreferredPlatform('Mozilla/5.0 (Linux; Android 14)')).toBe('android');
    expect(detectPreferredPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');

    render(<App />);
    const brainInput = screen.getByPlaceholderText('Add to brain dump...');
    fireEvent.change(brainInput, { target: { value: 'Ship Nivii website today' } });
    fireEvent.submit(brainInput.closest('form')!);
    expect(screen.getByText('Ship Nivii website today')).toBeInTheDocument();
  });

  it('switches subpages cleanly (Method, Pricing, About)', () => {
    render(<App />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Pricing' })[0]);
    expect(screen.getByText(/Community \/ Local-First Edition/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'About' })[0]);
    expect(screen.getByText(/Hi, I’m Abhilash and I built Nivii/i)).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Method' })[0]);
    expect(screen.getByText(/The psychology of the Nivii method/i)).toBeInTheDocument();
  });
});
