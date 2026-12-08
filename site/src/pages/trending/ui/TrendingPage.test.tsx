import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TrendingPage } from './TrendingPage';

afterEach(() => vi.unstubAllGlobals());

function renderRanking(status: 'ready' | 'collecting', size: number) {
  const entries = Array.from({ length: size }, (_, index) => {
    const id = String(index + 1);
    return [
      id,
      {
        fullName: `example/repo-${id}`,
        url: `https://github.com/example/repo-${id}`,
        primaryLanguage: 'Java',
        license: 'MIT',
      },
    ] as const;
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            schemaVersion: 1,
            source: 'github-api-observed',
            rankings: [
              {
                period: 'weekly',
                language: 'all',
                status,
                observedAt: '2026-12-08T00:00:00Z',
                baselineDate: '2026-12-01',
                items: entries.map(([repositoryId], index) => ({
                  repositoryId,
                  rank: index + 1,
                  netStarsChange: size - index,
                })),
              },
            ],
            repositories: Object.fromEntries(entries),
          }),
        ),
    ),
  );
  render(
    <MemoryRouter>
      <TrendingPage />
    </MemoryRouter>,
  );
}

describe('weekly trending', () => {
  it('shows at most ten ranked repositories and links to GitHub', async () => {
    renderRanking('ready', 12);

    const table = await screen.findByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(11);
    expect(within(table).getByRole('link', { name: 'example/repo-10' })).toHaveAttribute(
      'href',
      '/trending/example/repo-10',
    );
    expect(within(table).queryByRole('link', { name: 'example/repo-11' })).toBeNull();
    expect(within(table).getAllByRole('link', { name: '저장소 보기' })[0]).toHaveAttribute(
      'href',
      'https://github.com/example/repo-1',
    );
  });

  it('shows a distinct collecting state before baseline observations exist', async () => {
    renderRanking('collecting', 0);
    expect(await screen.findByRole('heading', { name: '집계 중' })).toBeVisible();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('shows a ready empty state when no repository gained stars', async () => {
    renderRanking('ready', 0);
    expect(
      await screen.findByRole('heading', { name: '스타가 증가한 저장소가 없어요' }),
    ).toBeVisible();
  });

  it('reports a failed snapshot request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 404 })),
    );
    render(
      <MemoryRouter>
        <TrendingPage />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: '트렌딩을 불러오지 못했어요' }),
    ).toBeVisible();
  });
});
