import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders the application heading and entry points', () => {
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
  });
});
