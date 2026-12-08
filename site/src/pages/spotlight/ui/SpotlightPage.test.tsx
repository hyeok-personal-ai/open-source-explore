import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { spotlightCards } from '../../../entities/spotlight';
import { SpotlightResultPage } from '../../spotlight-detail/ui/SpotlightResultPage';
import { SpotlightPage } from './SpotlightPage';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Spotlight navigation', () => {
  it('excludes the previous result when drawing again and replaces the draw route', async () => {
    const previous = spotlightCards[0];
    const router = createMemoryRouter(
      [
        { path: '/spotlight', Component: SpotlightPage },
        { path: '/spotlight/:id', Component: SpotlightResultPage },
      ],
      { initialEntries: [`/spotlight/${previous.id}`] },
    );

    render(<RouterProvider router={router} />);
    fireEvent.click(screen.getByRole('link', { name: '다시 뽑기' }));

    expect(await screen.findByRole('button', { name: '뽑는 중…' })).toBeDisabled();
    await screen.findByRole('heading', { name: '업데이트 분석' }, { timeout: 3000 });
    expect(router.state.location.pathname).not.toBe(`/spotlight/${previous.id}`);
    expect(router.state.historyAction).toBe('REPLACE');
  });
});
