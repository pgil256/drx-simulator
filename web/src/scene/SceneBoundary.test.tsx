// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SceneBoundary } from './SceneBoundary';

afterEach(() => vi.restoreAllMocks());

describe('SceneBoundary', () => {
  it('shows a plain message when the browser cannot draw in 3D', () => {
    render(<SceneBoundary canDraw={false}>picture</SceneBoundary>);
    expect(screen.getByRole('status')).toHaveTextContent('This browser cannot show the 3D machine');
    expect(screen.queryByText('picture')).toBeNull();
  });

  it('shows a message instead of an empty page when the scene fails', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('no model');
    };
    render(
      <SceneBoundary canDraw>
        <Broken />
      </SceneBoundary>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('The 3D machine did not load');
  });

  it('otherwise shows the scene', () => {
    render(<SceneBoundary canDraw>picture</SceneBoundary>);
    expect(screen.getByText('picture')).toBeInTheDocument();
  });
});
