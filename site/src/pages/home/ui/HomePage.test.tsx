import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from './HomePage';

afterEach(() => vi.unstubAllGlobals());

describe('HomePage', () => {
  it('renders the application heading and entry points', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 404 })),
    );
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: '오픈소스 탐색기', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Top 10 전체 보기' })).toHaveAttribute(
      'href',
      '/trending',
    );
    expect(screen.getByRole('link', { name: '슬롯 뽑기' })).toHaveAttribute('href', '/spotlight');
    expect(screen.getByRole('link', { name: '기여 후보 전체 보기' })).toHaveAttribute(
      'href',
      '/contributions',
    );
    expect(screen.getByRole('link', { name: '읽기 목록 전체 보기' })).toHaveAttribute(
      'href',
      '/study',
    );
    expect(
      await screen.findByRole('heading', { name: '트렌딩을 불러오지 못했어요' }),
    ).toBeVisible();
  });

  it('shows the first four repositories in the same order as the weekly ranking', async () => {
    const ids = ['3', '5', '2', '4', '1'];
    const repositories = Object.fromEntries(
      ids.map((id) => [
        id,
        {
          fullName: `example/repo-${id}`,
          url: `https://github.com/example/repo-${id}`,
          primaryLanguage: 'Java',
          license: 'MIT',
        },
      ]),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              schemaVersion: 1,
              source: 'github-api-observed',
              repositories,
              rankings: [
                {
                  period: 'weekly',
                  language: 'all',
                  status: 'ready',
                  observedAt: '2026-12-08T00:00:00Z',
                  baselineDate: '2026-12-01',
                  items: ids.map((repositoryId, index) => ({
                    repositoryId,
                    rank: index + 1,
                    netStarsChange: 20 - index,
                  })),
                },
              ],
            }),
          ),
      ),
    );
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );

    const rankList = (await screen.findByRole('link', { name: 'example/repo-3' })).closest('ol');
    expect(rankList).toBeInTheDocument();
    expect(
      within(rankList!)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['example/repo-3', 'example/repo-5', 'example/repo-2', 'example/repo-4']);
  });
});
