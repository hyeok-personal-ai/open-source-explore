export interface TrendingRepository {
  fullName: string;
  url: string;
  primaryLanguage: string;
  license: string;
}

interface RankingItem {
  repositoryId: string;
  rank: number;
  netStarsChange: number;
}

interface Ranking {
  period: string;
  language: string;
  status: 'collecting' | 'ready';
  observedAt: string;
  baselineDate: string;
  items: RankingItem[];
}

export interface TrendingSnapshot {
  schemaVersion: 1;
  source: 'github-api-observed';
  rankings: Ranking[];
  repositories: Record<string, TrendingRepository>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isRepository(value: unknown): value is TrendingRepository {
  return (
    isRecord(value) &&
    typeof value.fullName === 'string' &&
    /^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/.test(value.fullName) &&
    value.url === `https://github.com/${value.fullName}` &&
    typeof value.primaryLanguage === 'string' &&
    typeof value.license === 'string'
  );
}

function isRepositories(value: unknown): value is Record<string, TrendingRepository> {
  return isRecord(value) && Object.values(value).every(isRepository);
}

function isRanking(value: unknown, repositories: Record<string, unknown>): value is Ranking {
  return (
    isRecord(value) &&
    typeof value.period === 'string' &&
    typeof value.language === 'string' &&
    (value.status === 'ready' || value.status === 'collecting') &&
    typeof value.observedAt === 'string' &&
    Number.isFinite(Date.parse(value.observedAt)) &&
    typeof value.baselineDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.baselineDate) &&
    Array.isArray(value.items) &&
    (value.status === 'ready' || value.items.length === 0) &&
    value.items.every(
      (item: unknown, index: number) =>
        isRecord(item) &&
        typeof item.repositoryId === 'string' &&
        Object.hasOwn(repositories, item.repositoryId) &&
        item.rank === index + 1 &&
        typeof item.netStarsChange === 'number' &&
        Number.isSafeInteger(item.netStarsChange) &&
        item.netStarsChange > 0,
    )
  );
}

export async function fetchTrendingSnapshot(signal: AbortSignal): Promise<TrendingSnapshot> {
  const response = await fetch(new URL('data/trending.json', document.baseURI), { signal });
  if (!response.ok) throw new Error(`Failed to read trending data: HTTP ${response.status}`);
  const data: unknown = await response.json();
  if (!isRecord(data) || data.schemaVersion !== 1 || data.source !== 'github-api-observed') {
    throw new Error('Unsupported trending snapshot');
  }
  const { rankings, repositories } = data;
  if (
    !isRepositories(repositories) ||
    !Array.isArray(rankings) ||
    !rankings.every((ranking: unknown) => isRanking(ranking, repositories))
  ) {
    throw new Error('Invalid trending ranking or repository reference');
  }
  return { schemaVersion: 1, source: 'github-api-observed', rankings, repositories };
}

export function weeklyRanking(snapshot: TrendingSnapshot) {
  return snapshot.rankings.find(
    ({ period, language }) => period === 'weekly' && language === 'all',
  );
}

export function observedDate(value: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Seoul',
  }).format(new Date(value));
}
